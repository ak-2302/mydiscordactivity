# Dockyard

Discord Activities 向けのミニアプリワークスペースです。通常のブラウザでも利用できます。アプリ定義からランチャーを生成し、個人用データはブラウザでは LocalStorage、Discord 接続時は設定済みの Cloudflare D1 に保存します。

## 起動

Node.js 24 以降と npm を使用します。

```sh
npm ci
npm run dev
```

表示された URL をブラウザで開きます。Discord の設定なしで各ツールを試せます。

## ブラウザでアプリを作る

`npm run dev` の起動中に [Dockyard Studio](http://127.0.0.1:5173/studio.html) を開きます。HTML・CSS・JavaScript を編集すると右側のプレビューに即時反映されます。「保存」で `src/apps/custom.json` に書き込み、アプリ一覧にも反映します。ポートが異なる場合は起動時に表示された URL の末尾に `/studio.html` を付けてください。

Codex から同じ JSON を編集しても開発画面に反映されます。Studio はローカル開発専用です。プレビューと作成アプリは隔離された iframe で動き、外部通信と永続ストレージは利用できません。公開時は通常のビルド・デプロイが必要です。Studio 自体に AI 生成機能はありません。

## 初期アプリ

- GIFピッカーで HTTPS URL を登録し、カテゴリ、タグ、お気に入り、最近使用した項目で探せます。画像は登録先から読み込みます。利用権限のある画像を登録してください。
- 電卓、メモ帳、TODO、タイマー、ダイス、JSON エディタ、Markdown エディタを利用できます。
- 共有操作は明示的にボタンを押した場合だけ実行します。ブラウザではクリップボードへコピーします。Discord ではテキストを Activity のリンクとともに共有し、GIF は添付アップロード後に共有ダイアログを開きます。GIF の取得先が CORS を許可している必要があります。

## Discord と Cloudflare の設定

1. [Developer Portal](https://discord.com/developers/applications) で Application を作成します。Activities と User Install を有効にし、インストールのスコープに `applications.commands` を設定します。Bot のサーバー招待は不要です。
2. `.env.example` を `.env` にコピーし、公開可能な Application ID を `VITE_DISCORD_CLIENT_ID` に設定します。OAuth2 の Redirect URI も Portal で設定します。
3. `.dev.vars.example` を `.dev.vars` にコピーし、Application ID、Client Secret、Public Key を設定します。秘密情報はコミットしないでください。
4. D1 を作成します。

   ```sh
   npx wrangler login
   npx wrangler d1 create dockyard
   ```

   出力された database ID を使い、`wrangler.jsonc` に次の設定を追加します。

   ```json
   {
     "d1_databases": [
       { "binding": "DB", "database_name": "dockyard", "database_id": "発行されたID" }
     ],
     "vars": { "DISCORD_CLIENT_ID": "Application ID" }
   }
   ```

   ```sh
   npx wrangler d1 migrations apply dockyard --local
   npx wrangler d1 migrations apply dockyard --remote
   npm run worker:dev
   ```

   別のターミナルで `npm run dev` を起動します。Vite は `/api` をローカル Worker に転送します。

5. 本番では Worker をデプロイし、秘密情報を登録します。

   ```sh
   npm run worker:deploy
   npx wrangler secret put DISCORD_CLIENT_SECRET
   npx wrangler secret put DISCORD_PUBLIC_KEY
   ```

   Cloudflare Pages のビルドコマンドを `npm run build`、出力先を `dist` に設定し、ビルド環境に `VITE_DISCORD_CLIENT_ID` を指定します。Node.js 24 を使用してください。

6. Portal の URL Mappings で `/` を Pages のホスト名、`/api` を Worker のホスト名と `/api` パスに対応付けます。Target にプロトコルは付けません。外部 GIF の読み込みには配信元に応じた URL Mapping が必要です。Interactions Endpoint URL は Worker の `/api/interactions` を指定します。
7. Entry Point を APP_HANDLER に変更する場合は、設定済みの `.dev.vars` を使って次を実行します。既存の Entry Point だけを更新します。

   ```sh
   npm run discord:entry
   ```

   既定の DISCORD_LAUNCH_ACTIVITY は起動時に Discord がチャンネルへメッセージを送信します。APP_HANDLER では署名を検証して LAUNCH_ACTIVITY を返します。Discord 自体の起動表示や参加通知の有無はクライアントに依存します。

## 構成

- `src/apps/registry.ts` にアプリの名前、カテゴリ、利用モード、保存方式などを定義します。
- `src/apps/<name>/` にツールを実装し、`src/apps/Tool.tsx` にコンポーネントを登録します。
- `src/discord/` は SDK 接続と共有、`src/storage/` は保存形式を扱います。
- `worker/` は OAuth コード交換、署名検証、ユーザー別 D1 保存、GIF 添付を扱います。
- `migrations/` に D1 のスキーマがあります。

保存 API は Discord の OAuth トークンを検証して得たユーザー ID を使います。保存はデバイス間で競合した場合に後勝ちです。D1 未設定時は Discord 内の変更を永続化できません。

## 検証

```sh
npm run format:check
npm run lint
npm test
npm run build
```

GitHub Actions でも同じ検証を実行します。実際の Discord 起動、DM・グループ DM での表示、通話なしでの起動、共有、モバイルの動作は Portal 設定と実機で確認してください。共同利用、Durable Objects、Workers AI、KV は今後の拡張対象です。

## 参考資料

- [Discord Activity 開発ガイド](https://docs.discord.com/developers/activities/building-an-activity)
- [SDK リファレンス](https://docs.discord.com/developers/developer-tools/embedded-app-sdk)
- [Entry Point の設定](https://docs.discord.com/developers/activities/development-guides/user-actions#setting-up-an-entry-point-command)
- [URL Mapping](https://docs.discord.com/developers/activities/development-guides/local-development#url-mapping)
- [Discord 公式サンプル](https://github.com/discord/getting-started-activity)
- [Cloudflare D1](https://developers.cloudflare.com/d1/)

公式サンプルの client/server 分離と Vite 構成を参考にしました。サンプルは Vite 5 を使用し、ライセンス表記を確認できなかったため、コードは転載していません。

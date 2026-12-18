# 検証と制約

- Discord Application の認証情報と Cloudflare のリソースは未設定です。実機の起動、DM 表示、共有、D1 のリモート保存は未検証です。
- `npm audit` は Embedded App SDK の推移依存 Zod に重大度 high の警告を報告します。現行 SDK の依存範囲は Zod 3 で、自動修正は提供されていません。SDK 更新時に再確認してください。
- macOS の ChatGPT 同梱 Node ではネイティブモジュールの署名制約により Vite が起動できませんでした。Homebrew の Node でビルドとテストを確認しました。
- GIF の外部配信元によっては CORS や Discord の URL Mapping により読み込みと共有が制限されます。

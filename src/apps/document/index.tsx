import { lazy, Suspense } from 'react';
const Markdown = lazy(() => import('react-markdown'));
import type { ToolProps } from '../types';

export function DocumentTool({ id, value, onChange, onResult }: ToolProps & { id: string }) {
  return (
    <div className="tool-stack">
      <label htmlFor="document">本文</label>
      <textarea
        id="document"
        rows={14}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={id === 'markdown' ? '# 見出し\n\n本文を入力' : 'メモを入力してください'}
      />
      <small>この端末に保存します。Discord接続時は設定済みの保存先と同期します。</small>
      {id === 'markdown' && (
        <section className="preview">
          <strong>テキスト確認</strong>
          <Suspense fallback={<p>読み込み中</p>}>
            <Markdown>{value || '本文を入力すると表示されます。'}</Markdown>
          </Suspense>
        </section>
      )}
      <button onClick={() => onResult(value)} disabled={!value}>
        本文を共有
      </button>
    </div>
  );
}

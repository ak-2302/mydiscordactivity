import type { ToolProps } from '../types';

export function MemoTool({ value, onChange, onResult }: ToolProps) {
  return (
    <div className="tool-stack">
      <label htmlFor="document">本文</label>
      <textarea
        id="document"
        rows={14}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="メモを入力してください"
      />
      <small>{value.length}文字 · 自動保存</small>
      <button onClick={() => onResult(value)} disabled={!value.trim()}>
        本文を共有
      </button>
    </div>
  );
}

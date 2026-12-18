import { useState } from 'react';
import type { ToolProps } from '../types';

export function JsonTool({ onResult }: Pick<ToolProps, 'onResult'>) {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState('');
  function format() {
    try {
      const formatted = JSON.stringify(JSON.parse(input), null, 2);
      setInput(formatted);
      setStatus('JSONは有効です');
    } catch {
      setStatus('JSONの構文を確認してください');
    }
  }
  return (
    <div className="tool-stack">
      <label htmlFor="json-input">JSON</label>
      <textarea
        id="json-input"
        rows={12}
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          setStatus('');
        }}
        placeholder={'{\n  "key": "value"\n}'}
      />
      <button onClick={format}>検証して整形</button>
      <p role="status">{status}</p>
      <button disabled={!input} onClick={() => onResult(input)}>
        共有
      </button>
    </div>
  );
}

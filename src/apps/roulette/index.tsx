import { useState } from 'react';
import { randomIndex } from '../random';
import type { ToolProps } from '../types';

export function rouletteItems(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 100);
}

export function RouletteTool({ value, onChange, onResult }: ToolProps) {
  const [result, setResult] = useState('');
  const [spin, setSpin] = useState(0);
  const items = rouletteItems(value);
  return (
    <div className="tool-stack">
      <label htmlFor="roulette-items">候補（1行に1つ、最大100件）</label>
      <textarea
        id="roulette-items"
        rows={5}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setResult('');
        }}
        placeholder={'候補 A\n候補 B\n候補 C'}
      />
      <small>{items.length}件の候補</small>
      <output key={spin} className="result draw-result" aria-live="polite">
        {result || '—'}
      </output>
      <button
        disabled={!items.length}
        onClick={() => {
          setResult(items[randomIndex(items.length)]);
          setSpin((n) => n + 1);
        }}
      >
        抽選する
      </button>
      <button disabled={!result} onClick={() => onResult(result)}>
        結果を共有
      </button>
    </div>
  );
}

import { useState } from 'react';
import type { ToolProps } from '../types';
import { randomIndex } from '../random';

export function DiceTool({ onResult }: Pick<ToolProps, 'onResult'>) {
  const [sides, setSides] = useState(6);
  const [roll, setRoll] = useState<number | null>(null);
  return (
    <div className="tool-stack">
      <label>
        面数{' '}
        <input
          type="number"
          min={2}
          max={1000}
          value={sides}
          onChange={(e) => {
            setSides(Math.min(1000, Math.max(2, Math.floor(Number(e.target.value) || 2))));
            setRoll(null);
          }}
        />
      </label>
      <div className="inline wrap dice-presets">
        {[6, 12, 20].map((preset) => (
          <button
            key={preset}
            onClick={() => {
              setSides(preset);
              setRoll(null);
            }}
          >
            D{preset}
          </button>
        ))}
      </div>
      <output className="result" aria-live="polite">
        {roll ?? '—'}
      </output>
      <button
        onClick={() => {
          setRoll(randomIndex(sides) + 1);
        }}
      >
        ダイスを振る
      </button>
      <button disabled={roll === null} onClick={() => onResult(`D${sides}: ${roll}`)}>
        結果を共有
      </button>
    </div>
  );
}

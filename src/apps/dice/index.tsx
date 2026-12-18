import { useState } from 'react';
import type { ToolProps } from '../types';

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
          onChange={(e) =>
            setSides(Math.min(1000, Math.max(2, Math.floor(Number(e.target.value) || 2))))
          }
        />
      </label>
      <output className="result">{roll ?? '—'}</output>
      <button
        onClick={() => {
          const limit = Math.floor(0x100000000 / sides) * sides;
          const buf = new Uint32Array(1);
          do {
            crypto.getRandomValues(buf);
          } while (buf[0] >= limit);
          const n = (buf[0] % sides) + 1;
          setRoll(n);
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

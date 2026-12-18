import { useState } from 'react';
import { randomIndex } from '../random';
import type { ToolProps } from '../types';

export function CoinTool({ onResult }: Pick<ToolProps, 'onResult'>) {
  const [flip, setFlip] = useState<{ side: number; count: number } | null>(null);
  const side = flip?.side === 0 ? '表' : '裏';
  return (
    <div className="tool-stack">
      <div className="coin-stage">
        <div
          key={flip?.count ?? 0}
          className={`coin-face ${flip ? 'coin-flip' : ''}`}
          aria-hidden="true"
        >
          {flip ? side : '◉'}
        </div>
      </div>
      <output className="coin-result" aria-live="polite">
        {flip ? side : 'コインを投げてください'}
      </output>
      <button
        onClick={() => {
          const side = randomIndex(2);
          setFlip((old) => ({ side, count: (old?.count ?? 0) + 1 }));
        }}
      >
        コインを投げる
      </button>
      <button disabled={!flip} onClick={() => onResult(`コイントス：${side}`)}>
        結果を共有
      </button>
    </div>
  );
}

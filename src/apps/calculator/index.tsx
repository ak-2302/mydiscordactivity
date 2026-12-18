import { useState } from 'react';
import { calculate } from '../calculator';
import type { ToolProps } from '../types';

export function CalculatorTool({ onResult }: Pick<ToolProps, 'onResult'>) {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  function evaluate() {
    try {
      const answer = String(calculate(expression));
      setResult(answer);
    } catch {
      setResult('計算できません');
    }
  }
  return (
    <div className="tool-stack">
      <label htmlFor="expression">計算式</label>
      <input
        id="expression"
        value={expression}
        onChange={(e) => {
          setExpression(e.target.value);
          setResult('');
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') evaluate();
        }}
        placeholder="例 12 * (3 + 4)"
      />
      <div className="keypad">
        {[
          'C',
          '(',
          ')',
          '/',
          '7',
          '8',
          '9',
          '*',
          '4',
          '5',
          '6',
          '-',
          '1',
          '2',
          '3',
          '+',
          '0',
          '.',
          '=',
        ].map((k) => (
          <button
            key={k}
            onClick={() =>
              k === '='
                ? evaluate()
                : k === 'C'
                  ? (setExpression(''), setResult(''))
                  : (setExpression((v) => v + k), setResult(''))
            }
          >
            {k}
          </button>
        ))}
      </div>
      <output className="result" aria-live="polite">
        {result || '—'}
      </output>
      <button disabled={!result || result === '計算できません'} onClick={() => onResult(result)}>
        結果を共有
      </button>
    </div>
  );
}

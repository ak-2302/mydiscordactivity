import { useState } from 'react';
import type { ToolProps } from '../types';

export function hexToRgb(hex: string): [number, number, number] | null {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return null;
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as [
    number,
    number,
    number,
  ];
}

export function ColorTool({ onResult }: Pick<ToolProps, 'onResult'>) {
  const [hex, setHex] = useState('#82aaff');
  const [text, setText] = useState(hex);
  const rgb = hexToRgb(hex)!;
  return (
    <div className="tool-stack">
      <label htmlFor="color-picker">色を選択</label>
      <input
        id="color-picker"
        className="color-input"
        type="color"
        value={hex}
        onChange={(event) => {
          setHex(event.target.value);
          setText(event.target.value);
        }}
      />
      <label htmlFor="hex-value">HEX</label>
      <input
        id="hex-value"
        value={text}
        maxLength={7}
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          if (hexToRgb(next)) setHex(next);
        }}
      />
      <div
        className="color-swatch"
        style={{ backgroundColor: hex }}
        aria-label={`選択中の色 ${hex}`}
      />
      {!hexToRgb(text) && <small role="status">#RRGGBB の形式で入力してください。</small>}
      <output className="result">RGB({rgb.join(', ')})</output>
      <button
        disabled={!hexToRgb(text)}
        onClick={() => onResult(`${hex.toUpperCase()} / RGB(${rgb.join(', ')})`)}
      >
        色を共有
      </button>
    </div>
  );
}

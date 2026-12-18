import { useMemo } from 'react';
import type { ToolProps } from '../types';

export function countText(text: string) {
  const characters = [...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(text)]
    .length;
  return {
    characters,
    withoutSpaces: [
      ...new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(text.replace(/\s/g, '')),
    ].length,
    lines: text ? text.split(/\r\n|\r|\n/).length : 0,
  };
}

export function CounterTool({ value, onChange }: Pick<ToolProps, 'value' | 'onChange'>) {
  const count = useMemo(() => countText(value), [value]);
  return (
    <div className="tool-stack">
      <label htmlFor="count-text">文章</label>
      <textarea
        id="count-text"
        rows={8}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="文章を入力してください"
      />
      {value && (
        <button
          onClick={() => {
            if (window.confirm('入力した文章を消去しますか？')) onChange('');
          }}
        >
          入力を消去
        </button>
      )}
      <div className="count-stats" aria-live="polite">
        <div>
          <strong>{count.characters}</strong>
          <span>文字</span>
        </div>
        <div>
          <strong>{count.withoutSpaces}</strong>
          <span>空白除く</span>
        </div>
        <div>
          <strong>{count.lines}</strong>
          <span>行</span>
        </div>
      </div>
    </div>
  );
}

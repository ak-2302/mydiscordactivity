import { useEffect, useState } from 'react';

export function TimerTool() {
  const [minutes, setMinutes] = useState(5);
  const [remaining, setRemaining] = useState(300);
  const [end, setEnd] = useState<number | null>(null);
  useEffect(() => {
    if (end === null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(left);
      if (!left) setEnd(null);
    };
    const interval = window.setInterval(tick, 200);
    tick();
    return () => window.clearInterval(interval);
  }, [end]);
  return (
    <div className="tool-stack">
      <label>
        分数{' '}
        <input
          type="number"
          min={1}
          max={1440}
          disabled={end !== null}
          value={minutes}
          onChange={(e) => {
            const n = Math.min(1440, Math.max(1, Number(e.target.value) || 1));
            setMinutes(n);
            setRemaining(n * 60);
          }}
        />
      </label>
      <output className="result">
        {String(Math.floor(remaining / 60)).padStart(2, '0')}:
        {String(remaining % 60).padStart(2, '0')}
      </output>
      <div className="inline">
        <button
          onClick={() =>
            setEnd(end === null ? Date.now() + (remaining || minutes * 60) * 1000 : null)
          }
        >
          {end === null ? '開始' : '一時停止'}
        </button>
        <button
          onClick={() => {
            setEnd(null);
            setRemaining(minutes * 60);
          }}
        >
          リセット
        </button>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';

const saved = { minutes: 5, remaining: 300, end: null as number | null, completed: false };

export function TimerTool() {
  const [minutes, setMinutes] = useState(saved.minutes);
  const [remaining, setRemaining] = useState(
    saved.end === null ? saved.remaining : Math.max(0, Math.ceil((saved.end - Date.now()) / 1000)),
  );
  const [end, setEnd] = useState(saved.end);
  const [completed, setCompleted] = useState(saved.completed);
  useEffect(() => {
    saved.minutes = minutes;
    saved.remaining = remaining;
    saved.end = end;
    saved.completed = completed;
  }, [minutes, remaining, end, completed]);
  useEffect(() => {
    if (end === null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(left);
      if (!left) {
        setEnd(null);
        setCompleted(true);
      }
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
            const n = Math.min(1440, Math.max(1, Math.floor(Number(e.target.value) || 1)));
            setCompleted(false);
            setMinutes(n);
            setRemaining(n * 60);
          }}
        />
      </label>
      <div className="inline wrap timer-presets">
        {[1, 5, 10, 25].map((preset) => (
          <button
            key={preset}
            disabled={end !== null}
            onClick={() => {
              setMinutes(preset);
              setRemaining(preset * 60);
              setCompleted(false);
            }}
          >
            {preset}分
          </button>
        ))}
      </div>
      <output className="result" role="timer">
        {String(Math.floor(remaining / 60)).padStart(2, '0')}:
        {String(remaining % 60).padStart(2, '0')}
      </output>
      {completed && <p role="status">時間になりました。</p>}
      <div className="inline">
        <button
          onClick={() => {
            if (end === null) setCompleted(false);
            setEnd(end === null ? Date.now() + (remaining || minutes * 60) * 1000 : null);
          }}
        >
          {end === null ? '開始' : '一時停止'}
        </button>
        <button
          onClick={() => {
            setEnd(null);
            setCompleted(false);
            setRemaining(minutes * 60);
          }}
        >
          リセット
        </button>
      </div>
    </div>
  );
}

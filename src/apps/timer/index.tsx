import { useEffect, useState } from 'react';

const saved = { minutes: 5, remaining: 300, end: null as number | null, completed: false };

export function TimerTool() {
  const [minutes, setMinutes] = useState(saved.minutes);
  const [remaining, setRemaining] = useState(
    saved.end === null ? saved.remaining : Math.max(0, Math.ceil((saved.end - Date.now()) / 1000)),
  );
  const [end, setEnd] = useState(saved.end);
  const [completed, setCompleted] = useState(saved.completed);
  const totalSeconds = minutes * 60;
  const progress = Math.min(1, Math.max(0, remaining / totalSeconds));
  const isPaused = end === null && remaining > 0 && remaining < totalSeconds;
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
      <label className="timer-duration">
        <span>時間を設定</span>
        <input
          type="number"
          min={1}
          max={1440}
          aria-label="タイマーの分数"
          disabled={end !== null}
          value={minutes}
          onChange={(e) => {
            const n = Math.min(1440, Math.max(1, Math.floor(Number(e.target.value) || 1)));
            setCompleted(false);
            setMinutes(n);
            setRemaining(n * 60);
          }}
        />
        <span>分</span>
      </label>
      <div className="inline wrap timer-presets">
        {[1, 5, 10, 25].map((preset) => (
          <button
            key={preset}
            disabled={end !== null}
            aria-pressed={minutes === preset}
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
      <div className="timer-dial">
        <svg viewBox="0 0 240 240" aria-hidden="true">
          <circle className="timer-track" cx="120" cy="120" r="104" />
          <circle
            className="timer-progress"
            cx="120"
            cy="120"
            r="104"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 * (1 - progress)}
          />
        </svg>
        <div className="timer-dial-center">
          <span className="timer-caption">残り時間</span>
          <output className="result" role="timer">
            {String(Math.floor(remaining / 60)).padStart(2, '0')}:
            {String(remaining % 60).padStart(2, '0')}
          </output>
          <span className="timer-state">
            {completed ? '終了' : end !== null ? '計測中' : isPaused ? '一時停止中' : '待機中'}
          </span>
        </div>
      </div>
      {completed && (
        <p className="timer-complete" role="status">
          時間になりました。
        </p>
      )}
      <div className="inline timer-actions">
        <button
          className="timer-primary"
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

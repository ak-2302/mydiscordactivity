import { useEffect, useRef, useState } from 'react';

export function formatTime(milliseconds: number): string {
  const centiseconds = Math.floor(Math.max(0, milliseconds) / 10);
  const minutes = Math.floor(centiseconds / 6000);
  const seconds = Math.floor(centiseconds / 100) % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centiseconds % 100).padStart(2, '0')}`;
}

export function StopwatchTool() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const started = useRef(0);
  const accumulated = useRef(0);
  const read = () => accumulated.current + (running ? performance.now() - started.current : 0);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    const tick = () => {
      setElapsed(accumulated.current + performance.now() - started.current);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  function toggle() {
    if (running) {
      accumulated.current = read();
      setElapsed(accumulated.current);
      setRunning(false);
    } else {
      started.current = performance.now();
      setRunning(true);
    }
  }
  function reset() {
    setRunning(false);
    accumulated.current = 0;
    setElapsed(0);
    setLaps([]);
  }
  return (
    <div className="tool-stack">
      <output className="result time-display">{formatTime(elapsed)}</output>
      <div className="inline wrap">
        <button onClick={toggle}>{running ? '停止' : '開始'}</button>
        <button
          disabled={!running || laps.length >= 100}
          onClick={() => setLaps((old) => [read(), ...old])}
        >
          ラップ
        </button>
        <button onClick={reset}>リセット</button>
      </div>
      {laps.length > 0 && (
        <ol className="lap-list" reversed start={laps.length}>
          {laps.map((lap, index) => (
            <li key={laps.length - index}>
              <span>ラップ {laps.length - index}</span>
              <span>{formatTime(lap)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

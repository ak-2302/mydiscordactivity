import { useEffect, useRef, useState } from 'react';

export function formatTime(milliseconds: number): string {
  const centiseconds = Math.floor(Math.max(0, milliseconds) / 10);
  const minutes = Math.floor(centiseconds / 6000);
  const seconds = Math.floor(centiseconds / 100) % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centiseconds % 100).padStart(2, '0')}`;
}

const saved = { elapsed: 0, started: 0, running: false, laps: [] as number[] };

export function StopwatchTool() {
  const [elapsed, setElapsed] = useState(saved.elapsed);
  const [running, setRunning] = useState(saved.running);
  const [laps, setLaps] = useState(saved.laps);
  const started = useRef(saved.started);
  const accumulated = useRef(saved.elapsed);
  const read = () => accumulated.current + (running ? performance.now() - started.current : 0);

  useEffect(() => {
    if (!running) return;
    const tick = () => setElapsed(accumulated.current + performance.now() - started.current);
    const interval = window.setInterval(tick, 50);
    tick();
    return () => window.clearInterval(interval);
  }, [running]);

  useEffect(() => {
    saved.elapsed = accumulated.current;
    saved.started = started.current;
    saved.running = running;
    saved.laps = laps;
  }, [running, laps]);

  function toggle() {
    if (running) {
      accumulated.current = read();
      saved.elapsed = accumulated.current;
      setElapsed(accumulated.current);
      setRunning(false);
    } else {
      started.current = performance.now();
      saved.started = started.current;
      setRunning(true);
    }
  }
  function reset() {
    setRunning(false);
    accumulated.current = 0;
    saved.elapsed = 0;
    saved.running = false;
    saved.laps = [];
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
              <span>{formatTime(lap - (laps[index + 1] ?? 0))}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

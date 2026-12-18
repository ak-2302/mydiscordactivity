import { useState } from 'react';
import type { ToolProps } from '../types';

type Task = { text: string; done: boolean };

export function TodoTool({ value, onChange }: Pick<ToolProps, 'value' | 'onChange'>) {
  const [draft, setDraft] = useState('');
  let tasks: Task[] = [];
  try {
    const parsed: unknown = JSON.parse(value || '[]');
    if (Array.isArray(parsed))
      tasks = parsed.filter((t) => t && typeof t.text === 'string' && typeof t.done === 'boolean');
  } catch {
    /* 空のリストとして扱う */
  }
  function update(next: Task[]) {
    onChange(JSON.stringify(next));
  }
  return (
    <div className="tool-stack">
      <form
        className="inline"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) {
            update([...tasks, { text: draft.trim(), done: false }]);
            setDraft('');
          }
        }}
      >
        <input
          aria-label="タスク名"
          placeholder="タスクを入力"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button disabled={!draft.trim()}>追加</button>
      </form>
      {tasks.length === 0 && <p>タスクはまだありません。</p>}
      {tasks.map((task, i) => (
        <div className="task" key={i}>
          <label>
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => update(tasks.map((t, j) => (i === j ? { ...t, done: !t.done } : t)))}
            />{' '}
            {task.text}
          </label>
          <button onClick={() => update(tasks.filter((_, j) => i !== j))}>削除</button>
        </div>
      ))}
    </div>
  );
}

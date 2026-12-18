import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { isCustomApps, newCustomApp, previewDocument, type CustomApp } from './model';
import './studio.css';

type Source = 'html' | 'css' | 'javascript';
const sources: Source[] = ['html', 'css', 'javascript'];

function Studio() {
  const [apps, setApps] = useState<CustomApp[]>([]);
  const [draft, setDraft] = useState<CustomApp | null>(null);
  const [source, setSource] = useState<Source>('html');
  const [message, setMessage] = useState('読み込み中…');
  const [ready, setReady] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/__studio/apps')
      .then(async (response) => {
        const data: unknown = await response.json();
        if (!response.ok || !isCustomApps(data)) throw new Error();
        setApps(data);
        setDraft(data[0] ?? newCustomApp());
        setDirty(data.length === 0);
        setReady(true);
        setMessage('');
      })
      .catch(() => setMessage('開発サーバーに接続できません。npm run dev で起動してください。'));
  }, []);

  const editing = useRef({ dirty, saving, draft });
  editing.current = { dirty, saving, draft };

  useEffect(() => {
    if (!import.meta.hot) return;
    const update = () => {
      if (editing.current.saving) return;
      if (editing.current.dirty) {
        setMessage('外部で変更されました。未保存の編集を確認してください。');
        return;
      }
      void fetch('/__studio/apps')
        .then((response) => response.json())
        .then((data: unknown) => {
          if (!isCustomApps(data) || editing.current.dirty) return;
          setApps(data);
          setDraft(
            data.find((app) => app.id === editing.current.draft?.id) ?? data[0] ?? newCustomApp(),
          );
          setDirty(data.length === 0);
          setMessage('外部の変更を反映しました。');
        })
        .catch(() => setMessage('外部の変更を読み込めませんでした。'));
    };
    import.meta.hot.on('studio:apps-changed', update);
    return () => import.meta.hot?.off('studio:apps-changed', update);
  }, []);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function edit(patch: Partial<CustomApp>) {
    setDraft((current) => current && { ...current, ...patch });
    setDirty(true);
    setMessage('');
  }
  function select(next: CustomApp) {
    if (dirty && !window.confirm('未保存の変更を破棄しますか？')) return;
    setDraft(next);
    setDirty(!apps.some((app) => app.id === next.id));
    setMessage('');
  }
  async function persist(next: CustomApp[]) {
    if (!isCustomApps(next)) {
      setMessage('名前やコードの長さを確認してください。');
      return false;
    }
    setSaving(true);
    try {
      const response = await fetch('/__studio/apps', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      });
      if (!response.ok) throw new Error();
      setApps(next);
      setDirty(false);
      setMessage('保存しました。アプリ一覧に反映されます。');
      return true;
    } catch {
      setMessage('保存できませんでした。開発サーバーを確認してください。');
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function save() {
    if (!draft || saving) return;
    const next = apps.some((app) => app.id === draft.id)
      ? apps.map((app) => (app.id === draft.id ? draft : app))
      : [...apps, draft];
    await persist(next);
  }

  async function remove() {
    if (!draft || saving || !window.confirm('このアプリを削除しますか？')) return;
    const next = apps.filter((app) => app.id !== draft.id);
    if (await persist(next)) {
      setDraft(next[0] ?? newCustomApp());
      setDirty(next.length === 0);
      setMessage('削除しました。');
    }
  }

  return (
    <main className="studio">
      <header className="studio-header">
        <a href="/" className="studio-back" aria-label="アプリ一覧へ">
          <ArrowLeft size={22} />
        </a>
        <h1>Dockyard Studio</h1>
        <button disabled={!ready || saving} onClick={() => select(newCustomApp())}>
          <Plus size={17} /> 新規
        </button>
        <button disabled={!ready || !draft || !dirty || saving} onClick={() => void save()}>
          <Save size={17} /> 保存
        </button>
        {draft && apps.some((app) => app.id === draft.id) && (
          <button disabled={saving} onClick={() => void remove()}>
            <Trash2 size={17} /> 削除
          </button>
        )}
      </header>
      {ready && draft && (
        <>
          <div className="studio-options">
            <label>
              アプリ
              <select
                value={apps.some((app) => app.id === draft.id) ? draft.id : ''}
                onChange={(event) => {
                  const selected = apps.find((app) => app.id === event.target.value);
                  if (selected) select(selected);
                }}
              >
                {!apps.some((app) => app.id === draft.id) && <option value="">新規アプリ</option>}
                {apps.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              名前
              <input
                maxLength={40}
                value={draft.name}
                onChange={(event) => edit({ name: event.target.value })}
              />
            </label>
          </div>
          <div className="studio-workspace">
            <section className="studio-editor" aria-label="コード編集">
              <div className="studio-tabs">
                {sources.map((item) => (
                  <button key={item} aria-pressed={source === item} onClick={() => setSource(item)}>
                    {item.toUpperCase()}
                  </button>
                ))}
              </div>
              <textarea
                aria-label={`${source} コード`}
                spellCheck={false}
                value={draft[source]}
                onChange={(event) => edit({ [source]: event.target.value })}
              />
            </section>
            <section className="studio-preview" aria-label="ライブプレビュー">
              <h2>ライブプレビュー</h2>
              <iframe
                title="ライブプレビュー"
                sandbox="allow-scripts"
                srcDoc={previewDocument(draft)}
              />
            </section>
          </div>
        </>
      )}
      <p className="studio-status" role="status">
        {message || (dirty ? '未保存の変更があります。' : '')}
      </p>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<Studio />);

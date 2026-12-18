import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { CSSProperties } from 'react';
import { apps, type MiniApp } from './apps/registry';
import { Tool } from './apps/Tool';
import { previewDocument } from './studio/model';
import {
  emptyState,
  loadLocal,
  normalizeState,
  saveLocal,
  type WorkspaceState,
} from './storage/state';
import { connectDiscord, shareText, shareGif, type DiscordSession } from './discord/client';
import './style.css';

if (import.meta.hot) {
  import.meta.hot.on('studio:apps-changed', () => window.location.reload());
}

function App() {
  const inDiscord = new URLSearchParams(window.location.search).has('frame_id');
  const [state, setState] = useState<WorkspaceState>(() =>
    inDiscord ? emptyState() : loadLocal(),
  );
  const [active, setActive] = useState<string | null>(null);
  const [session, setSession] = useState<DiscordSession | null>(null);
  const [remoteReady, setRemoteReady] = useState(false);
  const [initialized, setInitialized] = useState(!inDiscord);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const connected = await connectDiscord();
        if (cancelled) return;
        if (!connected) {
          if (inDiscord) {
            setNotice('DiscordのClient IDを設定してください。');
          }
          return;
        }
        setSession(connected);
        const response = await fetch('/api/state', {
          headers: { Authorization: `Bearer ${connected.token}` },
        });
        if (cancelled) return;
        if (response.ok) {
          const payload = (await response.json()) as { state: unknown };
          setState(normalizeState(payload.state));
          setRemoteReady(true);
        } else {
          setState(emptyState());
          setNotice('クラウド保存を利用できません。変更はこの画面を閉じると失われます。');
        }
      } catch {
        if (!cancelled) {
          setNotice('Discord接続またはクラウド保存の設定を確認してください。');
        }
      } finally {
        if (!cancelled) setInitialized(true);
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!inDiscord && !session) {
      if (!saveLocal(state)) setNotice('端末への保存に失敗しました。');
    } else if (session && remoteReady) {
      const timer = window.setTimeout(() => {
        void fetch('/api/state', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
          body: JSON.stringify(state),
        })
          .then((r) => {
            if (!r.ok) setNotice('クラウド保存に失敗しました。');
          })
          .catch(() => setNotice('クラウド保存に失敗しました。'));
      }, 500);
      return () => window.clearTimeout(timer);
    }
  }, [state, session, remoteReady]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function share(value: string) {
    try {
      await shareText(session, value);
      setNotice(session ? '共有画面を開きました。' : 'クリップボードにコピーしました。');
    } catch (e) {
      setNotice(e instanceof Error ? e.message : '共有できませんでした。');
    }
  }
  async function shareMedia(url: string) {
    if (!session) {
      await share(url);
      return;
    }
    try {
      await shareGif(session, url);
      setNotice('GIFの共有画面を開きました。');
    } catch {
      setNotice('GIFを共有できませんでした。URL共有も利用できます。');
    }
  }
  const current = apps.find((app) => app.id === active);

  if (!initialized)
    return (
      <div className="loading-screen" role="status">
        Discord に接続しています…
      </div>
    );

  return (
    <div className="shell simple-shell" data-theme={state.theme}>
      <main className="simple-main">
        {current ? (
          <section className="simple-tool" key={current.id}>
            <header className="simple-tool-header">
              <button
                className="back-icon"
                aria-label="アプリ一覧に戻る"
                title="アプリ一覧に戻る"
                onClick={() => setActive(null)}
              >
                <ArrowLeft size={22} />
              </button>
              <h1>{current.name}</h1>
            </header>
            <div className="simple-tool-content">
              {current.custom ? (
                <iframe
                  className="custom-preview"
                  title={current.name}
                  sandbox="allow-scripts"
                  srcDoc={previewDocument(current.custom)}
                />
              ) : (
                <Tool
                  key={current.id}
                  id={current.id}
                  value={state.data[current.id] ?? ''}
                  onChange={(value) =>
                    setState((s) => ({ ...s, data: { ...s.data, [current.id]: value } }))
                  }
                  onResult={(value) => void share(value)}
                  onMedia={(url) => void shareMedia(url)}
                />
              )}
            </div>
          </section>
        ) : (
          <section className="simple-launcher" aria-label="アプリ一覧">
            {apps.map((app, index) => (
              <button
                className="simple-app"
                key={app.id}
                style={{ '--index': index } as CSSProperties}
                aria-label={`${app.name}を起動`}
                onClick={() => setActive(app.id)}
              >
                <AppIcon app={app} />
                <span className="simple-app-name">{app.name}</span>
              </button>
            ))}
          </section>
        )}
      </main>
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}

function AppIcon({ app }: { app: MiniApp }) {
  const Icon = app.icon;
  return (
    <span className={`app-icon ${app.color}`}>
      <Icon size={27} strokeWidth={1.8} />
    </span>
  );
}

createRoot(document.getElementById('root')!).render(<App />);

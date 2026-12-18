import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Clock3,
  Grid2X2,
  Heart,
  Layers3,
  Menu,
  Moon,
  Search,
  Settings2,
  Sun,
  X,
} from 'lucide-react';
import { apps, type MiniApp } from './apps/registry';
import { Tool } from './apps/Tool';
import {
  emptyState,
  loadLocal,
  normalizeState,
  saveLocal,
  type WorkspaceState,
} from './storage/state';
import { connectDiscord, shareText, shareGif, type DiscordSession } from './discord/client';
import './style.css';

type Section = 'all' | 'favorites' | 'recent' | 'settings';
const navigation = [
  { id: 'all', label: 'アプリ一覧', icon: Grid2X2 },
  { id: 'favorites', label: 'お気に入り', icon: Heart },
  { id: 'recent', label: '最近使ったアプリ', icon: Clock3 },
  { id: 'settings', label: '設定', icon: Settings2 },
] as const;

function App() {
  const inDiscord = new URLSearchParams(window.location.search).has('frame_id');
  const [state, setState] = useState<WorkspaceState>(() =>
    inDiscord ? emptyState() : loadLocal(),
  );
  const [section, setSection] = useState<Section>('all');
  const [active, setActive] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('すべて');
  const [session, setSession] = useState<DiscordSession | null>(null);
  const [remoteReady, setRemoteReady] = useState(false);
  const [initialized, setInitialized] = useState(!inDiscord);
  const [connection, setConnection] = useState(inDiscord ? 'Discord 接続待機中' : 'ブラウザモード');
  const [notice, setNotice] = useState('');
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const connected = await connectDiscord();
        if (cancelled) return;
        if (!connected) {
          if (inDiscord) {
            setConnection('設定が必要');
            setNotice('DiscordのClient IDを設定してください。');
          }
          return;
        }
        setSession(connected);
        setConnection('Discord 接続中');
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
          setConnection('Discord 接続失敗');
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
    if (!inDiscord && !session && connection === 'ブラウザモード') {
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
  }, [state, session, remoteReady, connection]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActive(null);
        setSection('all');
        setMenu(false);
        setSearchOpen(true);
        window.setTimeout(() => search.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  function navigate(next: Section) {
    setSection(next);
    setActive(null);
    setQuery('');
    setCategory('すべて');
    setSearchOpen(false);
    setMenu(false);
  }
  function openApp(id: string) {
    setMenu(false);
    setActive(id);
    setState((s) => ({ ...s, recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 30) }));
  }
  function favorite(id: string) {
    setState((s) => ({
      ...s,
      favorites: s.favorites.includes(id)
        ? s.favorites.filter((x) => x !== id)
        : [...s.favorites, id],
    }));
  }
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
  function move(id: string, direction: number) {
    setState((s) => {
      const order = [
        ...s.order.filter((x) => apps.some((a) => a.id === x)),
        ...apps.map((a) => a.id).filter((x) => !s.order.includes(x)),
      ];
      const i = order.indexOf(id),
        j = i + direction;
      if (j < 0 || j >= order.length) return s;
      [order[i], order[j]] = [order[j], order[i]];
      return { ...s, order };
    });
  }
  const order = [
    ...state.order.filter((id) => apps.some((a) => a.id === id)),
    ...apps.map((a) => a.id).filter((id) => !state.order.includes(id)),
  ];
  const ordered = order.map((id) => apps.find((a) => a.id === id)!);
  const current = apps.find((a) => a.id === active);
  const list = (
    section === 'recent'
      ? state.recent.map((id) => apps.find((a) => a.id === id)).filter((a): a is MiniApp => !!a)
      : ordered
  )
    .filter((a) => section !== 'favorites' || state.favorites.includes(a.id))
    .filter((a) => category === 'すべて' || a.category === category)
    .filter((a) =>
      `${a.name} ${a.description} ${a.category}`.toLowerCase().includes(query.trim().toLowerCase()),
    );

  const launcher = !current && section !== 'settings';

  if (!initialized)
    return (
      <div className="loading-screen" role="status">
        Discord に接続しています…
      </div>
    );

  return (
    <div className={`shell ${launcher ? 'launcher-view' : ''}`} data-theme={state.theme}>
      {!launcher && (
        <header className="mobile-bar">
          <button className="icon-button" aria-label="メニュー" onClick={() => setMenu(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
          <strong>Dockyard</strong>
        </header>
      )}
      {!launcher && (
        <aside className={`sidebar ${menu ? 'shown' : ''}`}>
          <div className="brand">
            <div className="brand-mark">
              <Layers3 size={25} />
            </div>
            <div>
              <strong>Dockyard</strong>
              <span>MINI APP WORKSPACE</span>
            </div>
          </div>
          <div className="nav-label">ワークスペース</div>
          <nav>
            {navigation.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className={section === id && !active ? 'nav-item selected' : 'nav-item'}
                onClick={() => navigate(id)}
              >
                <Icon size={19} />
                {label}
              </button>
            ))}
          </nav>
          <div className="connection">
            <span className={session ? 'dot online' : 'dot'} />
            <div>
              <strong>{session?.username ?? 'ローカル利用'}</strong>
              <small>{connection}</small>
            </div>
          </div>
        </aside>
      )}
      <main className="main">
        {!launcher && (
          <div className="topline">
            <span>
              WORKSPACE <ChevronRight size={14} />{' '}
              {current?.name ?? navigation.find((n) => n.id === section)?.label}
            </span>
            <button
              className="icon-button"
              aria-label={state.theme === 'dark' ? 'ライトテーマに変更' : 'ダークテーマに変更'}
              onClick={() =>
                setState((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))
              }
            >
              {state.theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </div>
        )}
        {current ? (
          <div className="tool-page">
            <button className="back" onClick={() => navigate('all')}>
              <ArrowLeft size={16} /> アプリ一覧へ
            </button>
            <div className="tool-heading">
              <AppIcon app={current} />
              <div>
                <p className="eyebrow">
                  {current.category} · v{current.version}
                </p>
                <h1>{current.name}</h1>
                <p>{current.description}</p>
              </div>
            </div>
            <div className="tool-panel">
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
            </div>
          </div>
        ) : section === 'settings' ? (
          <div className="settings-page">
            <p className="eyebrow">WORKSPACE SETTINGS</p>
            <h1>設定</h1>
            <div className="tool-panel tool-stack">
              <label>
                テーマ{' '}
                <select
                  value={state.theme}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      theme: e.target.value === 'light' ? 'light' : 'dark',
                    }))
                  }
                >
                  <option value="dark">ダーク</option>
                  <option value="light">ライト</option>
                </select>
              </label>
              <h2>アプリの並び順</h2>
              {ordered.map((a, i) => (
                <div className="task" key={a.id}>
                  <span>{a.name}</span>
                  <div className="inline">
                    <button
                      aria-label={`${a.name}を上へ`}
                      disabled={i === 0}
                      onClick={() => move(a.id, -1)}
                    >
                      <ArrowUp size={16} />
                    </button>
                    <button
                      aria-label={`${a.name}を下へ`}
                      disabled={i === ordered.length - 1}
                      onClick={() => move(a.id, 1)}
                    >
                      <ArrowDown size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="launcher-toolbar">
              <nav aria-label="ランチャー">
                {navigation.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    className={section === id ? 'icon-button selected' : 'icon-button'}
                    aria-label={label}
                    aria-current={section === id ? 'page' : undefined}
                    title={label}
                    onClick={() => navigate(id)}
                  >
                    <Icon size={20} />
                  </button>
                ))}
              </nav>
              <button
                className="icon-button"
                aria-label="アプリを検索"
                aria-expanded={searchOpen}
                title="アプリを検索"
                onClick={() => {
                  if (searchOpen) {
                    setQuery('');
                    setCategory('すべて');
                  }
                  setSearchOpen(!searchOpen);
                  if (!searchOpen) window.setTimeout(() => search.current?.focus(), 0);
                }}
              >
                {searchOpen ? <X size={20} /> : <Search size={20} />}
              </button>
            </div>
            {searchOpen && (
              <div className="controls launcher-controls">
                <label className="search">
                  <Search size={19} />
                  <input
                    ref={search}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="アプリを検索"
                    aria-label="アプリを検索"
                  />
                </label>
                <select
                  aria-label="カテゴリで絞り込む"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {['すべて', 'ユーティリティ', '開発ツール', 'ゲーム'].map((c) => (
                    <option key={c} value={c}>
                      {c === 'すべて' ? '全カテゴリ' : c}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <h1 className="visually-hidden">{navigation.find((n) => n.id === section)?.label}</h1>
            <div className="app-grid">
              {list.map((a) => (
                <article className="app-card" key={a.id}>
                  <button
                    className="card-open"
                    onClick={() => openApp(a.id)}
                    aria-label={`${a.name}を起動`}
                  >
                    <AppIcon app={a} />
                    <span className="card-title">{a.name}</span>
                  </button>
                  <button
                    className={`favorite ${state.favorites.includes(a.id) ? 'is-favorite' : ''}`}
                    aria-label={`${a.name}をお気に入り${state.favorites.includes(a.id) ? 'から削除' : 'に登録'}`}
                    onClick={() => favorite(a.id)}
                  >
                    <Heart
                      size={18}
                      fill={state.favorites.includes(a.id) ? 'currentColor' : 'none'}
                    />
                  </button>
                </article>
              ))}
            </div>
            {list.length === 0 && (
              <div className="empty">
                該当するアプリはありません。検索条件を変更するか、アプリ一覧から選んでください。
              </div>
            )}
          </>
        )}
        {!launcher && (
          <footer>
            <span>
              <span className="dot online" /> 個人モード
            </span>
            <span>
              <Check size={14} /> Dockyard v0.1
            </span>
          </footer>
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

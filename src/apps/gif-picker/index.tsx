import { useState } from 'react';
import type { ToolProps } from '../types';

interface Gif {
  id: string;
  url: string;
  name: string;
  category: string;
  tags: string;
  favorite: boolean;
  used: number;
}

export function GifTool({ value, onChange, onResult, onMedia }: ToolProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('すべて');
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [tags, setTags] = useState('');
  const [group, setGroup] = useState('リアクション');
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  let gifs: Gif[] = [];
  try {
    const parsed: unknown = JSON.parse(value || '[]');
    if (Array.isArray(parsed))
      gifs = parsed.filter(
        (g) =>
          g && typeof g.id === 'string' && typeof g.url === 'string' && typeof g.name === 'string',
      );
  } catch {
    /* 空の一覧として扱う */
  }
  function add() {
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:' || !name.trim()) throw new Error();
      const gif: Gif = {
        id: crypto.randomUUID(),
        url: parsed.href,
        name: name.trim(),
        category: group.trim() || 'その他',
        tags,
        favorite: false,
        used: 0,
      };
      onChange(JSON.stringify([gif, ...gifs]));
      setUrl('');
      setName('');
      setTags('');
      setError('');
    } catch {
      setError('名前と有効なHTTPS URLを入力してください。');
    }
  }
  function update(id: string, change: Partial<Gif>) {
    onChange(JSON.stringify(gifs.map((g) => (g.id === id ? { ...g, ...change } : g))));
  }
  const visible = gifs.filter(
    (g) =>
      (category === 'すべて' || g.category === category) &&
      (filter !== 'favorites' || g.favorite) &&
      (filter !== 'recent' || g.used > 0) &&
      `${g.name} ${g.tags} ${g.category}`.toLowerCase().includes(query.toLowerCase()),
  );
  if (filter === 'recent') visible.sort((a, b) => b.used - a.used);
  return (
    <div className="tool-stack">
      <div className="inline wrap">
        <input
          aria-label="GIF検索"
          placeholder="名前・タグで検索"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="GIFカテゴリ"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {['すべて', ...new Set(gifs.map((g) => g.category))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select aria-label="GIF表示" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">すべて</option>
          <option value="favorites">お気に入り</option>
          <option value="recent">最近使用</option>
        </select>
      </div>
      {visible.length === 0 && <p>表示するGIFはありません。下のフォームから登録できます。</p>}
      <div className="gif-grid">
        {visible.map((g) => (
          <article className="gif-card" key={g.id}>
            <img src={g.url} alt={g.name} loading="lazy" referrerPolicy="no-referrer" />
            <strong>{g.name}</strong>
            <small>
              {g.category} · {g.tags}
            </small>
            <div className="inline wrap">
              <button onClick={() => update(g.id, { favorite: !g.favorite })}>
                {g.favorite ? 'お気に入り解除' : 'お気に入り'}
              </button>
              <button
                onClick={() => {
                  update(g.id, { used: Date.now() });
                  onResult(g.url);
                }}
              >
                URLを共有
              </button>
              {onMedia && (
                <button
                  onClick={() => {
                    update(g.id, { used: Date.now() });
                    onMedia(g.url);
                  }}
                >
                  GIFを共有
                </button>
              )}
              <button onClick={() => onChange(JSON.stringify(gifs.filter((x) => x.id !== g.id)))}>
                削除
              </button>
            </div>
          </article>
        ))}
      </div>
      <details className="preview">
        <summary>GIFを登録</summary>
        <form
          className="tool-stack"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <label>
            名前 <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            HTTPS URL{' '}
            <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} required />
          </label>
          <label>
            カテゴリ <input value={group} onChange={(e) => setGroup(e.target.value)} />
          </label>
          <label>
            タグ{' '}
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="笑顔、了解"
            />
          </label>
          <small>
            画像の表示時に登録先のサーバーへアクセスします。利用権限のある画像を登録してください。
          </small>
          <button>登録する</button>
          <p role="status">{error}</p>
        </form>
      </details>
    </div>
  );
}

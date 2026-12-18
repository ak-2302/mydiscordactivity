export interface CustomApp {
  id: string;
  name: string;
  html: string;
  css: string;
  javascript: string;
}

export function isCustomApps(value: unknown): value is CustomApp[] {
  if (!Array.isArray(value) || value.length > 100) return false;
  const ids = new Set<string>();
  return value.every((item: unknown) => {
    if (!item || typeof item !== 'object') return false;
    const app = item as Record<string, unknown>;
    if (
      typeof app.id !== 'string' ||
      !/^custom-[a-z0-9-]{1,64}$/.test(app.id) ||
      ids.has(app.id) ||
      typeof app.name !== 'string' ||
      !app.name.trim() ||
      app.name.length > 40 ||
      !['html', 'css', 'javascript'].every(
        (key) => typeof app[key] === 'string' && (app[key] as string).length <= 100000,
      )
    )
      return false;
    ids.add(app.id);
    return true;
  });
}

export function previewDocument(app: CustomApp): string {
  // Escape closing tags so source cannot terminate its containing element.
  const css = app.css.replace(/<\/style/gi, '<\\/style');
  const js = app.javascript.replace(/<\/script/gi, '<\\/script');
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:">
<style>${css}</style></head><body>${app.html}<script>${js}</script></body></html>`;
}

export function newCustomApp(): CustomApp {
  return {
    id: `custom-${crypto.randomUUID()}`,
    name: '新しいアプリ',
    html: '<main>\n  <h1>こんにちは</h1>\n  <button id="count">0</button>\n</main>',
    css: 'body { font-family: system-ui, sans-serif; padding: 2rem; color: #e9edfa; background: #151923; }\nbutton { padding: .7rem 1.2rem; border: 0; border-radius: .7rem; cursor: pointer; }',
    javascript:
      "let count = 0;\ndocument.querySelector('#count').addEventListener('click', (event) => {\n  event.target.textContent = String(++count);\n});",
  };
}

import { describe, expect, it } from 'vitest';
import { isCustomApps, newCustomApp, previewDocument } from '../src/studio/model';

describe('studio apps', () => {
  it('validates unique custom app ids and source fields', () => {
    const app = newCustomApp();
    expect(isCustomApps([app])).toBe(true);
    expect(isCustomApps([app, app])).toBe(false);
    expect(isCustomApps([{ ...app, name: ' ' }])).toBe(false);
    expect(isCustomApps([{ ...app, id: 'calculator' }])).toBe(false);
    expect(isCustomApps([{ ...app, javascript: null }])).toBe(false);
  });

  it('includes sources in a restricted preview document', () => {
    const app = { ...newCustomApp(), css: '</style>', javascript: '</script>' };
    const html = previewDocument(app);
    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain('<\\/style>');
    expect(html).toContain('<\\/script>');
    expect(html).toContain(app.html);
  });
});

export interface WorkspaceState {
  favorites: string[];
  recent: string[];
  order: string[];
  theme: 'dark' | 'light';
  data: Record<string, string>;
}

export const emptyState = (): WorkspaceState => ({
  favorites: [],
  recent: [],
  order: [],
  theme: 'dark',
  data: {},
});

export function normalizeState(value: unknown): WorkspaceState {
  if (!value || typeof value !== 'object') return emptyState();
  const s = value as Partial<WorkspaceState>;
  const strings = (v: unknown) =>
    Array.isArray(v)
      ? [...new Set(v.filter((x): x is string => typeof x === 'string'))].slice(0, 200)
      : [];
  return {
    favorites: strings(s.favorites),
    recent: strings(s.recent),
    order: strings(s.order),
    theme: s.theme === 'light' ? 'light' : 'dark',
    data:
      s.data && typeof s.data === 'object' && !Array.isArray(s.data)
        ? Object.fromEntries(
            Object.entries(s.data).filter(
              (entry): entry is [string, string] => typeof entry[1] === 'string',
            ),
          )
        : {},
  };
}

export function loadLocal(): WorkspaceState {
  try {
    return normalizeState(JSON.parse(localStorage.getItem('dockyard:v1') ?? 'null'));
  } catch {
    return emptyState();
  }
}

export function saveLocal(state: WorkspaceState): boolean {
  try {
    localStorage.setItem('dockyard:v1', JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

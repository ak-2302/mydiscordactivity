import customApps from './custom.json';
import type { CustomApp } from '../studio/model';
import { Blocks, Calculator, NotebookPen, Timer, Dices, type LucideIcon } from 'lucide-react';

export type Category = 'ユーティリティ' | '開発ツール' | 'ゲーム';
export interface MiniApp {
  id: string;
  name: string;
  description: string;
  category: Category;
  version: string;
  modes: ('personal' | 'shared')[];
  permissions: string[];
  storage: 'none' | 'local';
  share: boolean;
  icon: LucideIcon;
  color: string;
  custom?: CustomApp;
}

const builtInApps: MiniApp[] = [
  {
    id: 'calculator',
    name: '電卓',
    description: '四則演算をすばやく計算',
    category: 'ユーティリティ',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'none',
    share: true,
    icon: Calculator,
    color: 'amber',
  },
  {
    id: 'notes',
    name: 'メモ帳',
    description: '思いついたことを記録',
    category: 'ユーティリティ',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'local',
    share: true,
    icon: NotebookPen,
    color: 'blue',
  },

  {
    id: 'timer',
    name: 'タイマー',
    description: '時間を決めてカウントダウン',
    category: 'ユーティリティ',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'none',
    share: false,
    icon: Timer,
    color: 'coral',
  },
  {
    id: 'dice',
    name: 'ダイス',
    description: '好きな面数でサイコロを振る',
    category: 'ゲーム',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'none',
    share: true,
    icon: Dices,
    color: 'violet',
  },
];

export const apps: MiniApp[] = [
  ...builtInApps,
  ...(customApps as CustomApp[]).map((app): MiniApp => ({
    id: app.id,
    name: app.name,
    description: '',
    category: 'ユーティリティ',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'none',
    share: false,
    icon: Blocks,
    color: 'blue',
    custom: app,
  })),
];

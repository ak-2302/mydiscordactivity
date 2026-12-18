import customApps from './custom.json';
import type { CustomApp } from '../studio/model';
import {
  Blocks,
  Images,
  Calculator,
  NotebookPen,
  ListTodo,
  Timer,
  Dices,
  Braces,
  FileText,
  type LucideIcon,
} from 'lucide-react';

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
    id: 'gif-picker',
    name: 'GIFピッカー',
    description: 'GIFを登録して検索・共有',
    category: 'ユーティリティ',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'local',
    share: true,
    icon: Images,
    color: 'violet',
  },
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
    id: 'todo',
    name: 'TODO',
    description: 'やることを一覧で管理',
    category: 'ユーティリティ',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'local',
    share: false,
    icon: ListTodo,
    color: 'mint',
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
  {
    id: 'json',
    name: 'JSONエディタ',
    description: 'JSONの検証と整形',
    category: '開発ツール',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'none',
    share: true,
    icon: Braces,
    color: 'lime',
  },
  {
    id: 'markdown',
    name: 'Markdown',
    description: 'Markdown文書を編集',
    category: '開発ツール',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'local',
    share: true,
    icon: FileText,
    color: 'slate',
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

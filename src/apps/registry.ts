import customApps from './custom.json';
import type { CustomApp } from '../studio/model';
import {
  Blocks,
  Calculator,
  NotebookPen,
  Timer,
  Dices,
  TimerReset as Stopwatch,
  Shuffle,
  Palette,
  Hand,
  Coins,
  TextCursorInput,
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
  {
    id: 'stopwatch',
    name: 'ストップウォッチ',
    description: '時間とラップを計測',
    category: 'ユーティリティ',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'none',
    share: false,
    icon: Stopwatch,
    color: 'mint',
  },
  {
    id: 'roulette',
    name: 'ルーレット',
    description: '候補からランダムに抽選',
    category: 'ゲーム',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'local',
    share: true,
    icon: Shuffle,
    color: 'coral',
  },
  {
    id: 'color',
    name: 'カラーピッカー',
    description: 'HEXとRGBを確認',
    category: 'ユーティリティ',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'none',
    share: true,
    icon: Palette,
    color: 'lime',
  },
  {
    id: 'rps',
    name: 'じゃんけん',
    description: 'グー・パー・チョキで対戦',
    category: 'ゲーム',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'none',
    share: true,
    icon: Hand,
    color: 'blue',
  },
  {
    id: 'coin',
    name: 'コイントス',
    description: 'コインの表と裏を抽選',
    category: 'ゲーム',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'none',
    share: true,
    icon: Coins,
    color: 'amber',
  },
  {
    id: 'counter',
    name: '文字数カウンター',
    description: '文章の文字数と行数を確認',
    category: 'ユーティリティ',
    version: '1.0',
    modes: ['personal'],
    permissions: [],
    storage: 'local',
    share: false,
    icon: TextCursorInput,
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

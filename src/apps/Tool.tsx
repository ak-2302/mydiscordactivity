import type { ToolProps } from './types';
import { CalculatorTool } from './calculator/index';
import { TimerTool } from './timer/index';
import { DiceTool } from './dice/index';
import { MemoTool } from './notes/index';

import { StopwatchTool } from './stopwatch/index';
import { RouletteTool } from './roulette/index';
import { ColorTool } from './color/index';
import { RockPaperScissorsTool } from './rock-paper-scissors/index';
import { CoinTool } from './coin/index';
import { CounterTool } from './counter/index';

export const toolComponents = {
  calculator: CalculatorTool,
  notes: MemoTool,
  timer: TimerTool,
  dice: DiceTool,
  stopwatch: StopwatchTool,
  roulette: RouletteTool,
  color: ColorTool,
  rps: RockPaperScissorsTool,
  coin: CoinTool,
  counter: CounterTool,
};

export function Tool({ id, ...props }: ToolProps & { id: string }) {
  const Component = toolComponents[id as keyof typeof toolComponents];
  return Component ? <Component {...props} /> : <p>アプリが見つかりません。</p>;
}

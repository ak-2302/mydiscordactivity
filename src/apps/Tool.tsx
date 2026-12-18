import type { ToolProps } from './types';
import { CalculatorTool } from './calculator/index';
import { TimerTool } from './timer/index';
import { DiceTool } from './dice/index';
import { MemoTool } from './notes/index';

export const toolComponents = {
  calculator: CalculatorTool,
  notes: MemoTool,
  timer: TimerTool,
  dice: DiceTool,
};

export function Tool({ id, ...props }: ToolProps & { id: string }) {
  const Component = toolComponents[id as keyof typeof toolComponents];
  return Component ? <Component {...props} /> : <p>アプリが見つかりません。</p>;
}

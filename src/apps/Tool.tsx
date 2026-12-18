import type { ToolProps } from './types';
import { CalculatorTool } from './calculator/index';
import { TodoTool } from './todo/index';
import { TimerTool } from './timer/index';
import { DiceTool } from './dice/index';
import { JsonTool } from './json/index';
import { GifTool } from './gif-picker/index';
import { DocumentTool } from './document/index';

export const toolComponents = {
  'gif-picker': GifTool,
  calculator: CalculatorTool,
  todo: TodoTool,
  timer: TimerTool,
  dice: DiceTool,
  json: JsonTool,
  notes: (props: ToolProps) => <DocumentTool {...props} id="notes" />,
  markdown: (props: ToolProps) => <DocumentTool {...props} id="markdown" />,
};

export function Tool({ id, ...props }: ToolProps & { id: string }) {
  const Component = toolComponents[id as keyof typeof toolComponents];
  return Component ? <Component {...props} /> : <p>アプリが見つかりません。</p>;
}

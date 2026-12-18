export interface ToolProps {
  value: string;
  onChange: (value: string) => void;
  onMedia?: (url: string) => void;
  onResult: (value: string) => void;
}

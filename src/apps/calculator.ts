// 四則演算だけを解釈し、入力をコードとして実行しない。
export function calculate(input: string): number {
  const tokens = input.match(/(?:\d+\.?\d*|\.\d+)|[()+\-*/]/g) ?? [];
  if (tokens.join('') !== input.replace(/\s/g, '') || !tokens.length)
    throw new Error('式を確認してください');
  let i = 0;
  function primary(): number {
    const t = tokens[i++];
    if (t === '-') return -primary();
    if (t === '+') return primary();
    if (t === '(') {
      const v = sum();
      if (tokens[i++] !== ')') throw new Error('括弧を確認してください');
      return v;
    }
    if (!t || !/^(?:\d|\.)/.test(t)) throw new Error('式を確認してください');
    return Number(t);
  }
  function product(): number {
    let v = primary();
    while (tokens[i] === '*' || tokens[i] === '/') {
      const op = tokens[i++];
      const rhs = primary();
      v = op === '*' ? v * rhs : v / rhs;
    }
    return v;
  }
  function sum(): number {
    let v = product();
    while (tokens[i] === '+' || tokens[i] === '-') {
      const op = tokens[i++];
      const rhs = product();
      v = op === '+' ? v + rhs : v - rhs;
    }
    return v;
  }
  const result = sum();
  if (i !== tokens.length || !Number.isFinite(result)) throw new Error('計算できません');
  return result;
}

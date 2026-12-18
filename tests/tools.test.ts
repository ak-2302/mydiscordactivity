import { describe, expect, it } from 'vitest';
import { formatTime } from '../src/apps/stopwatch';
import { rouletteItems } from '../src/apps/roulette';
import { hexToRgb } from '../src/apps/color';
import { judgeHand } from '../src/apps/rock-paper-scissors';
import { countText } from '../src/apps/counter';
import { randomIndex } from '../src/apps/random';

describe('追加ツール', () => {
  it('ストップウォッチを百分の一秒まで表示する', () => {
    expect(formatTime(0)).toBe('00:00.00');
    expect(formatTime(61239)).toBe('01:01.23');
    expect(formatTime(3600000)).toBe('60:00.00');
  });
  it('ルーレットの空行を除き件数を制限する', () => {
    expect(rouletteItems(' A\r\n\n B ')).toEqual(['A', 'B']);
    expect(rouletteItems(Array(110).fill('候補').join('\n'))).toHaveLength(100);
    expect(randomIndex(1)).toBe(0);
    expect(() => randomIndex(0)).toThrow();
  });
  it('HEXをRGBへ変換する', () => {
    expect(hexToRgb('#82aaff')).toEqual([130, 170, 255]);
    expect(hexToRgb('#xyz')).toBeNull();
  });
  it('じゃんけんの勝敗を判定する', () => {
    expect(judgeHand(0, 2)).toBe('勝ち');
    expect(judgeHand(1, 0)).toBe('勝ち');
    expect(judgeHand(2, 1)).toBe('勝ち');
    expect(judgeHand(0, 1)).toBe('負け');
    expect(judgeHand(1, 2)).toBe('負け');
    expect(judgeHand(2, 0)).toBe('負け');
    for (let i = 0; i < 3; i++) expect(judgeHand(i, i)).toBe('あいこ');
  });
  it('絵文字を一文字として数える', () => {
    expect(countText('')).toEqual({ characters: 0, withoutSpaces: 0, lines: 0 });
    expect(countText('あ 👨‍👩‍👧‍👦\nい')).toEqual({ characters: 5, withoutSpaces: 3, lines: 2 });
  });
});

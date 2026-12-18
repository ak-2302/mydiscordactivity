import { useState } from 'react';
import { randomIndex } from '../random';
import type { ToolProps } from '../types';

const hands = ['グー', 'パー', 'チョキ'] as const;
const symbols = ['✊', '✋', '✌️'];
export function judgeHand(player: number, computer: number): 'あいこ' | '勝ち' | '負け' {
  return player === computer ? 'あいこ' : (player + 2) % 3 === computer ? '勝ち' : '負け';
}

export function RockPaperScissorsTool({ onResult }: Pick<ToolProps, 'onResult'>) {
  const [round, setRound] = useState<{ player: number; computer: number; count: number } | null>(
    null,
  );
  const [score, setScore] = useState({ wins: 0, losses: 0, ties: 0 });
  return (
    <div className="tool-stack">
      <output key={round?.count ?? 0} className="result draw-result" aria-live="polite">
        {round
          ? `自分 ${symbols[round.player]} / 相手 ${symbols[round.computer]}　${judgeHand(round.player, round.computer)}`
          : '手を選んでください'}
      </output>
      <div className="inline wrap">
        {hands.map((hand, player) => (
          <button
            key={hand}
            onClick={() => {
              const computer = randomIndex(3);
              setRound((old) => ({ player, computer, count: (old?.count ?? 0) + 1 }));
              const outcome = judgeHand(player, computer);
              setScore((old) => ({
                wins: old.wins + Number(outcome === '勝ち'),
                losses: old.losses + Number(outcome === '負け'),
                ties: old.ties + Number(outcome === 'あいこ'),
              }));
            }}
          >
            {symbols[player]} {hand}
          </button>
        ))}
      </div>
      <small>
        勝ち {score.wins} · 負け {score.losses} · あいこ {score.ties}
      </small>
      <button
        disabled={!round}
        onClick={() =>
          round &&
          onResult(
            `じゃんけん：自分 ${hands[round.player]} / 相手 ${hands[round.computer]} — ${judgeHand(round.player, round.computer)}`,
          )
        }
      >
        結果を共有
      </button>
    </div>
  );
}

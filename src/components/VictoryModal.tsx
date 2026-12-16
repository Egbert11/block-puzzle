import { ArrowRight, RotateCcw, Star } from 'lucide-react';
import type { PuzzleDefinition } from '../game/puzzles';

interface VictoryModalProps {
  puzzle: PuzzleDefinition;
  totalStars: number;
  onNextPuzzle: () => void;
  onReplay: () => void;
}

export function VictoryModal({
  puzzle,
  totalStars,
  onNextPuzzle,
  onReplay,
}: VictoryModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
    >
      <div className="animate-bounce-in w-full max-w-sm rounded-[32px] border-4 border-amber-300 bg-gradient-to-b from-amber-50 to-white p-6 text-center shadow-2xl">
        <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-100 text-5xl shadow-inner">
          <span aria-hidden="true">{puzzle.emoji}</span>
        </div>

        <h2 id="victory-title" className="text-2xl font-black text-slate-800 sm:text-3xl">
          太棒啦！拼好啦！
        </h2>
        <p className="mt-1.5 text-base font-bold text-amber-700">
          你拼出了「{puzzle.title}」！
        </p>

        <div className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-amber-200 bg-amber-100/90 px-4 py-1.5 text-base font-black text-amber-800">
          <Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
          <span>星星总数：{totalStars} 颗</span>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onNextPuzzle}
            className="inline-flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-emerald-600 bg-emerald-500 px-5 py-3 text-xl font-black text-white shadow-md transition-all hover:bg-emerald-600 active:translate-y-0.5 active:border-b-2"
          >
            <span>下一关</span>
            <ArrowRight className="h-6 w-6" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onReplay}
            className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-amber-300 bg-white px-4 py-2 text-base font-extrabold text-amber-800 transition-all hover:bg-amber-50 active:translate-y-0.5 active:border-b-2"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>再拼一次</span>
          </button>
        </div>
      </div>
    </div>
  );
}

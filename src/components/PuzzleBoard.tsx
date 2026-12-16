import type { RefObject } from 'react';
import { canPieceFitSlot, type PuzzleGameState } from '../game/engine';
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  getBlockSpeechLabel,
} from '../game/puzzles';
import { BlockShapeSvg, SceneryBackdropSvg } from './WoodenBlockSvg';

interface PuzzleBoardProps {
  game: PuzzleGameState;
  svgRef: RefObject<SVGSVGElement | null>;
  snapCandidateSlotId: string | null;
  mismatchSlotId: string | null;
  onSlotTap: (slotId: string) => void;
}

export function PuzzleBoard({
  game,
  svgRef,
  snapCandidateSlotId,
  mismatchSlotId,
  onSlotTap,
}: PuzzleBoardProps) {
  const selectedPiece = game.selectedPieceId
    ? game.pieces.find((p) => p.id === game.selectedPieceId) ?? null
    : null;

  return (
    <div className="relative mx-auto w-full max-w-[540px] rounded-[28px] border-4 border-amber-300 bg-white/95 p-2 shadow-lg sm:p-3">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
        className="block h-auto w-full touch-none rounded-[20px] border-2 border-amber-100"
        role="img"
        aria-label={`${game.puzzle.title} 积木拼图画板`}
      >
        <SceneryBackdropSvg scenery={game.puzzle.scenery} />

        {/* Unfilled target slots */}
        {game.slots.map((slot) => {
          if (slot.filledByPieceId !== null) return null;

          const isHinted = game.hintedSlotId === slot.id;
          const isSnapTarget = snapCandidateSlotId === slot.id;
          const isCompatibleWithSelected =
            selectedPiece !== null && canPieceFitSlot(selectedPiece, slot);
          const isMismatchWiggle = mismatchSlotId === slot.id;
          const label = `放置 ${slot.partName} ${getBlockSpeechLabel(slot.color, slot.shape)}`;

          return (
            <g
              key={slot.id}
              transform={`translate(${slot.x}, ${slot.y})`}
              role="button"
              tabIndex={0}
              aria-label={label}
              onClick={() => onSlotTap(slot.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSlotTap(slot.id);
                }
              }}
              className={`cursor-pointer focus:outline-none ${
                isMismatchWiggle
                  ? 'animate-gentle-wiggle'
                  : isHinted || isCompatibleWithSelected
                    ? 'animate-slot-pulse'
                    : ''
              }`}
            >
              {/* Generous invisible touch hit target for 3-year-olds */}
              <circle cx={0} cy={0} r={Math.max(slot.width, slot.height) * 0.56 + 10} fill="transparent" />

              <BlockShapeSvg
                shape={slot.shape}
                width={slot.width}
                height={slot.height}
                color={slot.color}
                rotation={slot.rotation}
                variant="slot"
                isHighlighted={isHinted || isCompatibleWithSelected}
                isSnapTarget={isSnapTarget}
              />

              {isHinted && (
                <text
                  x={0}
                  y={5}
                  textAnchor="middle"
                  fontSize="18"
                  aria-hidden="true"
                >
                  ✨
                </text>
              )}
            </g>
          );
        })}

        {/* Placed wooden blocks */}
        {game.slots.map((slot) => {
          if (slot.filledByPieceId === null) return null;
          const piece = game.pieces.find((p) => p.id === slot.filledByPieceId);
          if (!piece) return null;
          const isJustPlaced = game.lastPlacedSlotId === slot.id;

          return (
            <g
              key={`filled-${slot.id}`}
              transform={`translate(${slot.x}, ${slot.y})`}
              className={isJustPlaced ? 'animate-block-pop' : ''}
            >
              <BlockShapeSvg
                shape={piece.shape}
                width={piece.width}
                height={piece.height}
                color={piece.color}
                rotation={slot.rotation}
                variant="block"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

import { RotateCw, Trash2, Eraser } from 'lucide-react';
import { useRef, useState } from 'react';
import type { FreeBlock } from '../game/engine';
import {
  BLOCK_COLORS,
  BLOCK_SHAPES,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  COLOR_PALETTE,
  SHAPE_CATALOG,
  type BlockColor,
  type BlockShape,
} from '../game/puzzles';
import { BlockShapeSvg, StandaloneBlockSvg } from './WoodenBlockSvg';

interface FreeBuildCanvasProps {
  blocks: FreeBlock[];
  selectedBlockId: string | null;
  activeColor: BlockColor;
  onSelectColor: (color: BlockColor) => void;
  onSpawnBlock: (shape: BlockShape) => void;
  onSelectBlock: (blockId: string | null) => void;
  onMoveBlock: (blockId: string, x: number, y: number) => void;
  onRotateSelected: () => void;
  onDeleteSelected: () => void;
  onClearAll: () => void;
}

export function FreeBuildCanvas({
  blocks,
  selectedBlockId,
  activeColor,
  onSelectColor,
  onSpawnBlock,
  onSelectBlock,
  onMoveBlock,
  onRotateSelected,
  onDeleteSelected,
  onClearAll,
}: FreeBuildCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const clientToBoard = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: BOARD_WIDTH / 2, y: BOARD_HEIGHT / 2 };
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return { x: BOARD_WIDTH / 2, y: BOARD_HEIGHT / 2 };
    }
    return {
      x: ((clientX - rect.left) / rect.width) * BOARD_WIDTH,
      y: ((clientY - rect.top) / rect.height) * BOARD_HEIGHT,
    };
  };

  const handleBlockPointerDown = (
    e: React.PointerEvent<SVGGElement>,
    blockId: string,
  ) => {
    e.stopPropagation();
    onSelectBlock(blockId);
    setDraggingId(blockId);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors in headless environments
    }
  };

  const handleBlockPointerMove = (e: React.PointerEvent<SVGGElement>) => {
    if (!draggingId) return;
    const pt = clientToBoard(e.clientX, e.clientY);
    onMoveBlock(draggingId, pt.x, pt.y);
  };

  const handleBlockPointerUp = () => {
    setDraggingId(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3">
      {/* Grassy sky canvas */}
      <div className="relative mx-auto w-full max-w-[600px] rounded-[28px] border-4 border-emerald-300 bg-white/95 p-2 shadow-lg sm:p-3">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
          onClick={() => onSelectBlock(null)}
          className="block h-auto w-full touch-none rounded-[20px] border-2 border-sky-100"
          role="img"
          aria-label="自由搭积木草地天空画板"
        >
          {/* Sky + clouds + sun + rolling green meadow */}
          <rect width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="#e0f2fe" />
          <circle cx={346} cy={52} r={24} fill="#fde047" />
          <g fill="#ffffff" opacity={0.9}>
            <circle cx={72} cy={58} r={18} />
            <circle cx={96} cy={56} r={22} />
            <circle cx={120} cy={60} r={16} />
            <circle cx={224} cy={46} r={14} />
            <circle cx={244} cy={44} r={18} />
            <circle cx={264} cy={48} r={13} />
          </g>
          <ellipse cx={200} cy={312} rx={245} ry={66} fill="#86efac" />
          <ellipse cx={110} cy={320} rx={155} ry={46} fill="#4ade80" />

          {blocks.length === 0 && (
            <text
              x={BOARD_WIDTH / 2}
              y={BOARD_HEIGHT / 2 - 6}
              textAnchor="middle"
              fill="#0369a1"
              fontSize="16"
              fontWeight="bold"
              opacity={0.75}
            >
              点下面的积木放上来，拖动随便摆！
            </text>
          )}

          {blocks.map((block) => (
            <g
              key={block.id}
              transform={`translate(${block.x}, ${block.y})`}
              onPointerDown={(e) => handleBlockPointerDown(e, block.id)}
              onPointerMove={handleBlockPointerMove}
              onPointerUp={handleBlockPointerUp}
              onPointerCancel={handleBlockPointerUp}
              onClick={(e) => {
                e.stopPropagation();
                onSelectBlock(block.id);
              }}
              className="cursor-grab active:cursor-grabbing"
              role="button"
              tabIndex={0}
              aria-label={`${COLOR_PALETTE[block.color].name}${SHAPE_CATALOG[block.shape].name} 积木`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectBlock(block.id);
                }
              }}
            >
              <BlockShapeSvg
                shape={block.shape}
                width={block.width}
                height={block.height}
                color={block.color}
                rotation={block.rotation}
                isSelected={block.id === selectedBlockId}
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Block manipulation actions */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onRotateSelected}
          disabled={!selectedBlockId}
          className="inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-b-4 border-sky-400 bg-sky-50 px-4 py-2 text-sm font-black text-sky-800 shadow-xs transition-all hover:bg-sky-100 active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          <span>转一转</span>
        </button>

        <button
          type="button"
          onClick={onDeleteSelected}
          disabled={!selectedBlockId}
          className="inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-b-4 border-rose-300 bg-rose-50 px-4 py-2 text-sm font-black text-rose-700 shadow-xs transition-all hover:bg-rose-100 active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>拿走这块</span>
        </button>

        <button
          type="button"
          onClick={onClearAll}
          disabled={blocks.length === 0}
          className="inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-b-4 border-amber-300 bg-white px-4 py-2 text-sm font-black text-amber-800 shadow-xs transition-all hover:bg-amber-50 active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Eraser className="h-4 w-4" aria-hidden="true" />
          <span>清空画板</span>
        </button>
      </div>

      {/* Color selector + Shape spawner palette */}
      <div className="rounded-3xl border-3 border-amber-200 bg-white/90 p-3 shadow-md">
        <div className="mb-3 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="选择积木颜色">
          {BLOCK_COLORS.map((colorId) => {
            const swatch = COLOR_PALETTE[colorId];
            const isSelected = activeColor === colorId;
            return (
              <button
                key={colorId}
                type="button"
                onClick={() => onSelectColor(colorId)}
                aria-label={`选择${swatch.name}`}
                aria-pressed={isSelected}
                style={{ backgroundColor: swatch.fill, borderColor: swatch.border }}
                className={`h-9 w-9 cursor-pointer rounded-full border-3 transition-transform sm:h-10 sm:w-10 ${
                  isSelected ? 'scale-115 ring-4 ring-amber-300' : 'hover:scale-105'
                }`}
              />
            );
          })}
        </div>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7" role="group" aria-label="点击添加积木">
          {BLOCK_SHAPES.map((shapeId) => {
            const info = SHAPE_CATALOG[shapeId];
            return (
              <button
                key={shapeId}
                type="button"
                onClick={() => onSpawnBlock(shapeId)}
                aria-label={`添加${COLOR_PALETTE[activeColor].name}${info.name}`}
                className="flex min-h-[72px] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-b-4 border-amber-200 bg-amber-50/75 p-2 transition-all hover:bg-amber-100 active:translate-y-0.5 active:border-b-2"
              >
                <StandaloneBlockSvg
                  shape={shapeId}
                  color={activeColor}
                  width={info.defaultWidth * 0.72}
                  height={info.defaultHeight * 0.72}
                  className="h-10 w-10"
                />
                <span className="text-xs font-extrabold text-slate-700">{info.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

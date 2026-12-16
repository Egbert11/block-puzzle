import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  PUZZLES,
  SHAPE_CATALOG,
  type BlockColor,
  type BlockShape,
  type PuzzleDefinition,
  type PuzzleSlotSpec,
} from './puzzles';

export const MAGNETIC_SNAP_RADIUS = 62;
export const MISMATCH_RADIUS = 46;

export interface PuzzleSlotState extends PuzzleSlotSpec {
  filledByPieceId: string | null;
}

export interface PuzzlePieceState {
  id: string;
  shape: BlockShape;
  color: BlockColor;
  width: number;
  height: number;
  rotation: number;
  partName: string;
  placedSlotId: string | null;
}

export interface PuzzleGameState {
  puzzleIndex: number;
  puzzle: PuzzleDefinition;
  slots: PuzzleSlotState[];
  pieces: PuzzlePieceState[];
  selectedPieceId: string | null;
  hintedPieceId: string | null;
  hintedSlotId: string | null;
  lastPlacedSlotId: string | null;
  status: 'playing' | 'won';
  moves: number;
}

export interface PlaceResult {
  nextState: PuzzleGameState;
  outcome: 'snapped' | 'won' | 'mismatch' | 'invalid';
  placedPiece?: PuzzlePieceState;
  targetSlot?: PuzzleSlotState;
}

export interface FreeBlock {
  id: string;
  shape: BlockShape;
  color: BlockColor;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export function normalizeRotation(deg: number): number {
  const modded = ((Math.round(deg) % 360) + 360) % 360;
  return modded;
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function createPuzzleState(
  puzzleIndex: number,
  rng: () => number = Math.random,
): PuzzleGameState {
  const safeIndex = ((puzzleIndex % PUZZLES.length) + PUZZLES.length) % PUZZLES.length;
  const puzzle = PUZZLES[safeIndex];

  const slots: PuzzleSlotState[] = puzzle.slots.map((slot) => ({
    ...slot,
    filledByPieceId: null,
  }));

  const rawPieces: PuzzlePieceState[] = puzzle.slots.map((slot, idx) => ({
    id: `piece-${puzzle.id}-${idx}`,
    shape: slot.shape,
    color: slot.color,
    width: slot.width,
    height: slot.height,
    rotation: slot.rotation,
    partName: slot.partName,
    placedSlotId: null,
  }));

  return {
    puzzleIndex: safeIndex,
    puzzle,
    slots,
    pieces: shuffleWithRng(rawPieces, rng),
    selectedPieceId: null,
    hintedPieceId: null,
    hintedSlotId: null,
    lastPlacedSlotId: null,
    status: 'playing',
    moves: 0,
  };
}

export function isRotationEquivalent(
  shape: BlockShape,
  pieceRot: number,
  slotRot: number,
): boolean {
  const a = normalizeRotation(pieceRot);
  const b = normalizeRotation(slotRot);
  switch (shape) {
    case 'circle':
      return true;
    case 'square':
      return a % 90 === b % 90;
    case 'rect':
    case 'diamond':
      return a % 180 === b % 180;
    case 'hexagon':
      return a % 60 === b % 60;
    case 'triangle':
    case 'semicircle':
      return a === b;
  }
}

export function canPieceFitSlot(
  piece: Pick<PuzzlePieceState, 'shape' | 'color' | 'width' | 'height' | 'rotation' | 'placedSlotId'>,
  slot: Pick<PuzzleSlotState, 'shape' | 'color' | 'width' | 'height' | 'rotation' | 'filledByPieceId'>,
): boolean {
  if (piece.placedSlotId !== null) return false;
  if (slot.filledByPieceId !== null) return false;
  if (piece.shape !== slot.shape || piece.color !== slot.color) return false;
  if (Math.abs(piece.width - slot.width) > 1 || Math.abs(piece.height - slot.height) > 1) {
    return false;
  }
  return isRotationEquivalent(piece.shape, piece.rotation, slot.rotation);
}

export function findCompatibleSlots(
  state: PuzzleGameState,
  pieceId: string,
): PuzzleSlotState[] {
  const piece = state.pieces.find((p) => p.id === pieceId);
  if (!piece || piece.placedSlotId !== null) return [];
  return state.slots.filter((slot) => canPieceFitSlot(piece, slot));
}

export function findNearestCompatibleSlot(
  state: PuzzleGameState,
  pieceId: string,
  boardX: number,
  boardY: number,
  maxRadius: number = MAGNETIC_SNAP_RADIUS,
): PuzzleSlotState | null {
  const candidates = findCompatibleSlots(state, pieceId);
  let best: PuzzleSlotState | null = null;
  let bestDist = maxRadius;

  for (const slot of candidates) {
    const dist = Math.hypot(boardX - slot.x, boardY - slot.y);
    if (dist <= bestDist) {
      bestDist = dist;
      best = slot;
    }
  }
  return best;
}

export function findNearestIncompatibleSlot(
  state: PuzzleGameState,
  pieceId: string,
  boardX: number,
  boardY: number,
  maxRadius: number = MISMATCH_RADIUS,
): PuzzleSlotState | null {
  const piece = state.pieces.find((p) => p.id === pieceId);
  if (!piece || piece.placedSlotId !== null) return null;

  let best: PuzzleSlotState | null = null;
  let bestDist = maxRadius;

  for (const slot of state.slots) {
    if (slot.filledByPieceId !== null) continue;
    if (canPieceFitSlot(piece, slot)) continue;
    const dist = Math.hypot(boardX - slot.x, boardY - slot.y);
    if (dist <= bestDist) {
      bestDist = dist;
      best = slot;
    }
  }
  return best;
}

export function selectPiece(
  state: PuzzleGameState,
  pieceId: string | null,
): PuzzleGameState {
  if (state.status !== 'playing') return state;
  if (pieceId === null) {
    return { ...state, selectedPieceId: null };
  }
  const piece = state.pieces.find((p) => p.id === pieceId);
  if (!piece || piece.placedSlotId !== null) return state;

  const wasHinted = state.hintedPieceId === pieceId;
  const nextSelected =
    state.selectedPieceId === pieceId && !wasHinted ? null : pieceId;
  return {
    ...state,
    selectedPieceId: nextSelected,
    hintedPieceId: null,
    hintedSlotId: null,
  };
}

export function placePieceInSlot(
  state: PuzzleGameState,
  pieceId: string,
  slotId: string,
): PlaceResult {
  if (state.status !== 'playing') {
    return { nextState: state, outcome: 'invalid' };
  }
  const piece = state.pieces.find((p) => p.id === pieceId);
  const slot = state.slots.find((s) => s.id === slotId);
  if (!piece || !slot || piece.placedSlotId !== null || slot.filledByPieceId !== null) {
    return { nextState: state, outcome: 'invalid' };
  }

  if (!canPieceFitSlot(piece, slot)) {
    return { nextState: state, outcome: 'mismatch', targetSlot: slot };
  }

  const nextSlots = state.slots.map((s) =>
    s.id === slotId ? { ...s, filledByPieceId: piece.id } : s,
  );
  const nextPieces = state.pieces.map((p) =>
    p.id === pieceId ? { ...p, placedSlotId: slotId } : p,
  );
  const allFilled = nextSlots.every((s) => s.filledByPieceId !== null);

  const nextState: PuzzleGameState = {
    ...state,
    slots: nextSlots,
    pieces: nextPieces,
    selectedPieceId: null,
    hintedPieceId: null,
    hintedSlotId: null,
    lastPlacedSlotId: slotId,
    status: allFilled ? 'won' : 'playing',
    moves: state.moves + 1,
  };

  return {
    nextState,
    outcome: allFilled ? 'won' : 'snapped',
    placedPiece: { ...piece, placedSlotId: slotId },
    targetSlot: { ...slot, filledByPieceId: piece.id },
  };
}

export function triggerHint(state: PuzzleGameState): PuzzleGameState {
  if (state.status !== 'playing') return state;
  const unplacedPiece = state.pieces.find((p) => p.placedSlotId === null);
  if (!unplacedPiece) return state;

  const compatibleSlot = state.slots.find((s) => canPieceFitSlot(unplacedPiece, s));
  if (!compatibleSlot) return state;

  return {
    ...state,
    selectedPieceId: unplacedPiece.id,
    hintedPieceId: unplacedPiece.id,
    hintedSlotId: compatibleSlot.id,
  };
}

export function getUnplacedPieces(state: PuzzleGameState): PuzzlePieceState[] {
  return state.pieces.filter((p) => p.placedSlotId === null);
}

export function getPlacedCount(state: PuzzleGameState): number {
  return state.slots.filter((s) => s.filledByPieceId !== null).length;
}

const STARS_STORAGE_KEY = 'block_puzzle_total_stars_v1';
const COMPLETED_STORAGE_KEY = 'block_puzzle_completed_ids_v1';

export function loadTotalStars(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(STARS_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveTotalStars(stars: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STARS_STORAGE_KEY, String(Math.max(0, Math.floor(stars))));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function loadCompletedPuzzleIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COMPLETED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveCompletedPuzzleIds(ids: readonly string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify([...new Set(ids)]));
  } catch {
    // Ignore storage errors
  }
}

export function createFreeBlock(
  shape: BlockShape,
  color: BlockColor,
  indexOffset = 0,
): FreeBlock {
  const info = SHAPE_CATALOG[shape];
  const spreadX = ((indexOffset % 5) - 2) * 26;
  const spreadY = ((Math.floor(indexOffset / 5) % 3) - 1) * 24;
  return {
    id: `free-${Date.now()}-${indexOffset}-${Math.random().toString(36).slice(2, 6)}`,
    shape,
    color,
    x: clampBoardX(BOARD_WIDTH / 2 + spreadX),
    y: clampBoardY(BOARD_HEIGHT / 2 + spreadY - 12),
    width: info.defaultWidth,
    height: info.defaultHeight,
    rotation: 0,
  };
}

export function clampBoardX(x: number): number {
  return Math.max(36, Math.min(BOARD_WIDTH - 36, x));
}

export function clampBoardY(y: number): number {
  return Math.max(36, Math.min(BOARD_HEIGHT - 36, y));
}

export function moveFreeBlock(
  blocks: readonly FreeBlock[],
  blockId: string,
  x: number,
  y: number,
): FreeBlock[] {
  return blocks.map((b) =>
    b.id === blockId ? { ...b, x: clampBoardX(x), y: clampBoardY(y) } : b,
  );
}

export function rotateFreeBlock(
  blocks: readonly FreeBlock[],
  blockId: string,
  stepDegrees = 45,
): FreeBlock[] {
  return blocks.map((b) =>
    b.id === blockId
      ? { ...b, rotation: normalizeRotation(b.rotation + stepDegrees) }
      : b,
  );
}

export function deleteFreeBlock(
  blocks: readonly FreeBlock[],
  blockId: string,
): FreeBlock[] {
  return blocks.filter((b) => b.id !== blockId);
}

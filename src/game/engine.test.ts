import { describe, expect, it, beforeEach } from 'vitest';
import {
  canPieceFitSlot,
  createFreeBlock,
  createPuzzleState,
  deleteFreeBlock,
  findCompatibleSlots,
  findNearestCompatibleSlot,
  findNearestIncompatibleSlot,
  getPlacedCount,
  getUnplacedPieces,
  loadCompletedPuzzleIds,
  loadTotalStars,
  moveFreeBlock,
  placePieceInSlot,
  rotateFreeBlock,
  saveCompletedPuzzleIds,
  saveTotalStars,
  selectPiece,
  triggerHint,
} from './engine';
import { BOARD_HEIGHT, BOARD_WIDTH, PUZZLES } from './puzzles';

describe('puzzle definitions & engine', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('defines 8 themed puzzles with valid board bounds', () => {
    expect(PUZZLES).toHaveLength(8);
    const ids = new Set(PUZZLES.map((p) => p.id));
    expect(ids.size).toBe(8);

    for (const puzzle of PUZZLES) {
      expect(puzzle.slots.length).toBeGreaterThanOrEqual(5);
      for (const slot of puzzle.slots) {
        expect(slot.x).toBeGreaterThan(0);
        expect(slot.x).toBeLessThan(BOARD_WIDTH);
        expect(slot.y).toBeGreaterThan(0);
        expect(slot.y).toBeLessThan(BOARD_HEIGHT);
      }
    }
  });

  it('creates initial puzzle state and wraps indices safely', () => {
    const state = createPuzzleState(0, () => 0.5);
    expect(state.puzzle.id).toBe('rocket');
    expect(state.slots).toHaveLength(5);
    expect(state.pieces).toHaveLength(5);
    expect(getPlacedCount(state)).toBe(0);
    expect(getUnplacedPieces(state)).toHaveLength(5);
    expect(state.status).toBe('playing');

    const wrapped = createPuzzleState(8, () => 0.5);
    expect(wrapped.puzzle.id).toBe('rocket');

    const negativeWrapped = createPuzzleState(-1, () => 0.5);
    expect(negativeWrapped.puzzle.id).toBe('robot');
  });

  it('checks rotation symmetry and interchangeable slots correctly', () => {
    // Circle ignores rotation
    expect(
      canPieceFitSlot(
        { shape: 'circle', color: 'orange', width: 64, height: 64, rotation: 90, placedSlotId: null },
        { shape: 'circle', color: 'orange', width: 64, height: 64, rotation: 0, filledByPieceId: null },
      ),
    ).toBe(true);

    // Square fits 90-degree increments
    expect(
      canPieceFitSlot(
        { shape: 'square', color: 'sky', width: 70, height: 70, rotation: 180, placedSlotId: null },
        { shape: 'square', color: 'sky', width: 70, height: 70, rotation: 0, filledByPieceId: null },
      ),
    ).toBe(true);

    // Triangle requires exact rotation
    expect(
      canPieceFitSlot(
        { shape: 'triangle', color: 'red', width: 80, height: 68, rotation: 180, placedSlotId: null },
        { shape: 'triangle', color: 'red', width: 80, height: 68, rotation: 0, filledByPieceId: null },
      ),
    ).toBe(false);

    // Train wheels are interchangeable
    const trainState = createPuzzleState(1, () => 0.5);
    const wheelPiece = trainState.pieces.find((p) => p.shape === 'circle');
    expect(wheelPiece).toBeDefined();
    const compatibleWheels = findCompatibleSlots(trainState, wheelPiece!.id);
    expect(compatibleWheels).toHaveLength(2);
  });

  it('finds nearest compatible and incompatible slots for magnetic snap', () => {
    const state = createPuzzleState(0, () => 0.5);
    const nosePiece = state.pieces.find((p) => p.partName === '火箭头')!;
    const noseSlot = state.slots.find((s) => s.id === 'rocket-nose')!;
    const cabinSlot = state.slots.find((s) => s.id === 'rocket-cabin')!;

    // Within snap radius of compatible slot
    const nearMatch = findNearestCompatibleSlot(
      state,
      nosePiece.id,
      noseSlot.x + 25,
      noseSlot.y + 15,
    );
    expect(nearMatch?.id).toBe(noseSlot.id);

    // Far away returns null
    const farAway = findNearestCompatibleSlot(state, nosePiece.id, 10, 10);
    expect(farAway).toBeNull();

    // Near incompatible slot detects mismatch
    const nearMismatch = findNearestIncompatibleSlot(
      state,
      nosePiece.id,
      cabinSlot.x + 5,
      cabinSlot.y + 5,
    );
    expect(nearMismatch?.id).toBe(cabinSlot.id);
  });

  it('places pieces, rejects mismatches, and detects puzzle completion', () => {
    let state = createPuzzleState(0, () => 0.5);
    const nosePiece = state.pieces.find((p) => p.partName === '火箭头')!;
    const cabinSlot = state.slots.find((s) => s.id === 'rocket-cabin')!;

    const mismatch = placePieceInSlot(state, nosePiece.id, cabinSlot.id);
    expect(mismatch.outcome).toBe('mismatch');
    expect(mismatch.nextState).toBe(state);

    // Solve all 5 slots
    for (const slot of state.slots) {
      const piece = state.pieces.find((p) => canPieceFitSlot(p, slot))!;
      const res = placePieceInSlot(state, piece.id, slot.id);
      state = res.nextState;
      if (getUnplacedPieces(state).length === 0) {
        expect(res.outcome).toBe('won');
      } else {
        expect(res.outcome).toBe('snapped');
      }
    }

    expect(state.status).toBe('won');
    expect(getPlacedCount(state)).toBe(5);
    expect(state.moves).toBe(5);
  });

  it('supports selection toggle and hint trigger', () => {
    let state = createPuzzleState(0, () => 0.5);
    const firstPiece = state.pieces[0];

    state = selectPiece(state, firstPiece.id);
    expect(state.selectedPieceId).toBe(firstPiece.id);

    state = selectPiece(state, firstPiece.id);
    expect(state.selectedPieceId).toBeNull();

    const hinted = triggerHint(state);
    expect(hinted.hintedPieceId).toBeTruthy();
    expect(hinted.hintedSlotId).toBeTruthy();
    expect(hinted.selectedPieceId).toBe(hinted.hintedPieceId);
  });

  it('persists stars and completed puzzle IDs safely', () => {
    expect(loadTotalStars()).toBe(0);
    saveTotalStars(7);
    expect(loadTotalStars()).toBe(7);

    expect(loadCompletedPuzzleIds()).toEqual([]);
    saveCompletedPuzzleIds(['rocket', 'train', 'rocket']);
    expect(loadCompletedPuzzleIds()).toEqual(['rocket', 'train']);
  });

  it('handles free build block creation, clamped movement, rotation, and deletion', () => {
    const b1 = createFreeBlock('triangle', 'red', 0);
    expect(b1.shape).toBe('triangle');
    expect(b1.color).toBe('red');
    expect(b1.rotation).toBe(0);

    let list = [b1];
    list = moveFreeBlock(list, b1.id, -50, 999);
    expect(list[0].x).toBe(36);
    expect(list[0].y).toBe(BOARD_HEIGHT - 36);

    list = rotateFreeBlock(list, b1.id, 45);
    expect(list[0].rotation).toBe(45);

    list = rotateFreeBlock(list, b1.id, 360);
    expect(list[0].rotation).toBe(45);

    list = deleteFreeBlock(list, b1.id);
    expect(list).toHaveLength(0);
  });
});

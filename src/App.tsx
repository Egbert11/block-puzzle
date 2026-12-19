import confetti from 'canvas-confetti';
import {
  Blocks,
  Check,
  Home,
  Lightbulb,
  MessageSquareText,
  Music2,
  Puzzle,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { resolvePlaygroundUrl } from './lib/portal';
import { FreeBuildCanvas } from './components/FreeBuildCanvas';
import { PuzzleBoard } from './components/PuzzleBoard';
import { VictoryModal } from './components/VictoryModal';
import { StandaloneBlockSvg } from './components/WoodenBlockSvg';
import {
  createFreeBlock,
  createPuzzleState,
  deleteFreeBlock,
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
  type FreeBlock,
  type PuzzleGameState,
  type PuzzlePieceState,
} from './game/engine';
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  COLOR_PALETTE,
  PUZZLES,
  getBlockSpeechLabel,
  type BlockColor,
  type BlockShape,
} from './game/puzzles';
import { audioEngine } from './lib/audio';

type GameMode = 'puzzle' | 'free';

interface DragSession {
  piece: PuzzlePieceState;
  startX: number;
  startY: number;
  clientX: number;
  clientY: number;
  isDragging: boolean;
}

export function App() {
  const [mode, setMode] = useState<GameMode>('puzzle');
  const [game, setGame] = useState<PuzzleGameState>(() => createPuzzleState(0));
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [totalStars, setTotalStars] = useState<number>(() => loadTotalStars());
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCompletedPuzzleIds());
  const [bannerTip, setBannerTip] = useState<string>('拖一拖积木，或者点一下积木再点虚线框！');
  const [dragSession, setDragSession] = useState<DragSession | null>(null);
  const [snapCandidateSlotId, setSnapCandidateSlotId] = useState<string | null>(null);
  const [mismatchSlotId, setMismatchSlotId] = useState<string | null>(null);

  // Free build mode state
  const [freeBlocks, setFreeBlocks] = useState<FreeBlock[]>([]);
  const [selectedFreeBlockId, setSelectedFreeBlockId] = useState<string | null>(null);
  const [activeFreeColor, setActiveFreeColor] = useState<BlockColor>('red');
  const [freeSpawnCount, setFreeSpawnCount] = useState(0);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const suppressClickRef = useRef(false);
  const awardedWinRef = useRef(false);
  const mismatchTimerRef = useRef<number | null>(null);

  const unplacedPieces = useMemo(() => getUnplacedPieces(game), [game]);
  const placedCount = useMemo(() => getPlacedCount(game), [game]);
  const totalSlots = game.slots.length;
  const progressPct = totalSlots > 0 ? Math.round((placedCount / totalSlots) * 100) : 100;

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current !== null) {
        window.clearTimeout(mismatchTimerRef.current);
      }
      audioEngine.stopSpeech();
    };
  }, []);

  useEffect(() => {
    if (!musicEnabled) return;

    const handleVisibilityChange = () => {
      if (document.hidden) audioEngine.stopMusic();
      else audioEngine.startMusic();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      audioEngine.stopMusic();
    };
  }, [musicEnabled]);

  useEffect(() => {
    if (game.status === 'won' && !awardedWinRef.current) {
      awardedWinRef.current = true;
      audioEngine.playVictory(soundEnabled);
      audioEngine.speakChinese(game.puzzle.victorySpeech, voiceEnabled);

      setTotalStars((prev) => {
        const next = prev + 1;
        saveTotalStars(next);
        return next;
      });
      setCompletedIds((prev) => {
        if (prev.includes(game.puzzle.id)) return prev;
        const next = [...prev, game.puzzle.id];
        saveCompletedPuzzleIds(next);
        return next;
      });

      try {
        void confetti({
          particleCount: 95,
          spread: 80,
          origin: { y: 0.55 },
        });
      } catch {
        // Ignore confetti errors in headless test environments
      }
    }
  }, [game.status, game.puzzle.id, game.puzzle.victorySpeech, soundEnabled, voiceEnabled]);

  const flashMismatchSlot = (slotId: string) => {
    setMismatchSlotId(slotId);
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
    }
    mismatchTimerRef.current = window.setTimeout(() => {
      setMismatchSlotId(null);
    }, 520);
  };

  const clientToBoard = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * BOARD_WIDTH,
      y: ((clientY - rect.top) / rect.height) * BOARD_HEIGHT,
    };
  };

  const startPuzzle = (puzzleIndex: number) => {
    audioEngine.unlock();
    audioEngine.playTool(soundEnabled);
    awardedWinRef.current = false;
    setDragSession(null);
    setSnapCandidateSlotId(null);
    setMismatchSlotId(null);
    const nextState = createPuzzleState(puzzleIndex);
    setGame(nextState);
    setBannerTip(`我们来拼「${nextState.puzzle.title}」吧！`);
    audioEngine.speakChinese(`一起来拼${nextState.puzzle.title}`, voiceEnabled);
  };

  const handlePieceSnapFeedback = (
    nextState: PuzzleGameState,
    piece: PuzzlePieceState,
    isWin: boolean,
  ) => {
    const blockLabel = getBlockSpeechLabel(piece.color, piece.shape);
    if (!isWin) {
      const count = getPlacedCount(nextState);
      audioEngine.playSnap(soundEnabled, count);
      audioEngine.speakChinese(blockLabel, voiceEnabled);
      setBannerTip(`太棒啦！放好了一块${blockLabel}！`);
    } else {
      setBannerTip(`耶！${nextState.puzzle.title}拼好啦！`);
    }
  };

  const handleTrayPieceTap = (piece: PuzzlePieceState) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    audioEngine.unlock();
    const next = selectPiece(game, piece.id);
    setGame(next);
    const blockLabel = getBlockSpeechLabel(piece.color, piece.shape);
    if (next.selectedPieceId === piece.id) {
      audioEngine.playTap(soundEnabled);
      audioEngine.speakChinese(blockLabel, voiceEnabled);
      setBannerTip(`选好了${blockLabel}，请点画板上闪闪发光的位置！`);
    } else {
      audioEngine.playTap(soundEnabled);
      setBannerTip('点一块积木，或者直接拖到画板上！');
    }
  };

  const handleSlotTap = (slotId: string) => {
    audioEngine.unlock();
    if (!game.selectedPieceId) {
      const slot = game.slots.find((s) => s.id === slotId);
      if (slot) {
        const neededLabel = getBlockSpeechLabel(slot.color, slot.shape);
        audioEngine.playTap(soundEnabled);
        audioEngine.speakChinese(`这里需要${neededLabel}`, voiceEnabled);
        setBannerTip(`这里需要一块「${neededLabel}」，先点下面的积木哦！`);
      }
      return;
    }

    const result = placePieceInSlot(game, game.selectedPieceId, slotId);
    if (result.outcome === 'snapped' || result.outcome === 'won') {
      setGame(result.nextState);
      if (result.placedPiece) {
        handlePieceSnapFeedback(result.nextState, result.placedPiece, result.outcome === 'won');
      }
    } else if (result.outcome === 'mismatch') {
      audioEngine.playGentleBoop(soundEnabled);
      flashMismatchSlot(slotId);
      setBannerTip('差一点点！再找一找相同颜色和形状的框框哦！');
    }
  };

  const handlePiecePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    piece: PuzzlePieceState,
  ) => {
    if (game.status !== 'playing') return;
    audioEngine.unlock();
    setDragSession({
      piece,
      startX: e.clientX,
      startY: e.clientY,
      clientX: e.clientX,
      clientY: e.clientY,
      isDragging: false,
    });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors in unsupported environments
    }
  };

  const handlePiecePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragSession) return;
    const dist = Math.hypot(e.clientX - dragSession.startX, e.clientY - dragSession.startY);
    const activeDragging = dragSession.isDragging || dist > 8;

    setDragSession((prev) =>
      prev
        ? {
            ...prev,
            clientX: e.clientX,
            clientY: e.clientY,
            isDragging: activeDragging,
          }
        : null,
    );

    if (activeDragging) {
      const boardPt = clientToBoard(e.clientX, e.clientY);
      if (boardPt) {
        const candidate = findNearestCompatibleSlot(
          game,
          dragSession.piece.id,
          boardPt.x,
          boardPt.y,
        );
        setSnapCandidateSlotId(candidate ? candidate.id : null);
      } else {
        setSnapCandidateSlotId(null);
      }
    }
  };

  const finishDragSession = (clientX: number, clientY: number) => {
    if (!dragSession) return;
    const session = dragSession;
    setDragSession(null);
    setSnapCandidateSlotId(null);

    if (!session.isDragging) return;

    suppressClickRef.current = true;
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 0);

    const boardPt = clientToBoard(clientX, clientY);
    if (!boardPt) return;

    const compatible = findNearestCompatibleSlot(
      game,
      session.piece.id,
      boardPt.x,
      boardPt.y,
    );

    if (compatible) {
      const result = placePieceInSlot(game, session.piece.id, compatible.id);
      if (result.outcome === 'snapped' || result.outcome === 'won') {
        setGame(result.nextState);
        if (result.placedPiece) {
          handlePieceSnapFeedback(result.nextState, result.placedPiece, result.outcome === 'won');
        }
        return;
      }
    }

    const mismatch = findNearestIncompatibleSlot(
      game,
      session.piece.id,
      boardPt.x,
      boardPt.y,
    );
    if (mismatch) {
      audioEngine.playGentleBoop(soundEnabled);
      flashMismatchSlot(mismatch.id);
      setBannerTip('这个位置形状不太一样，再试试别的小框框吧！');
    }
  };

  const handleHint = () => {
    audioEngine.unlock();
    const next = triggerHint(game);
    if (next === game) return;
    audioEngine.playTool(soundEnabled);
    setGame(next);
    if (next.hintedPieceId) {
      const piece = next.pieces.find((p) => p.id === next.hintedPieceId);
      if (piece) {
        const label = getBlockSpeechLabel(piece.color, piece.shape);
        audioEngine.speakChinese(`试试把${label}放到闪光的位置`, voiceEnabled);
        setBannerTip(`小提示：把发光的「${label}」放进 ✨ 框框里！`);
      }
    }
  };

  const handleResetPuzzle = () => {
    startPuzzle(game.puzzleIndex);
  };

  const handleNextPuzzle = () => {
    startPuzzle((game.puzzleIndex + 1) % PUZZLES.length);
  };

  // Free build handlers
  const handleSpawnFreeBlock = (shape: BlockShape) => {
    audioEngine.unlock();
    const block = createFreeBlock(shape, activeFreeColor, freeSpawnCount);
    setFreeBlocks((prev) => [...prev, block]);
    setSelectedFreeBlockId(block.id);
    setFreeSpawnCount((c) => c + 1);
    audioEngine.playTap(soundEnabled);
    audioEngine.speakChinese(getBlockSpeechLabel(activeFreeColor, shape), voiceEnabled);
  };

  const handleMoveFreeBlock = (blockId: string, x: number, y: number) => {
    setFreeBlocks((prev) => moveFreeBlock(prev, blockId, x, y));
  };

  const handleRotateSelectedFreeBlock = () => {
    if (!selectedFreeBlockId) return;
    audioEngine.unlock();
    audioEngine.playTool(soundEnabled);
    setFreeBlocks((prev) => rotateFreeBlock(prev, selectedFreeBlockId, 45));
  };

  const handleDeleteSelectedFreeBlock = () => {
    if (!selectedFreeBlockId) return;
    audioEngine.unlock();
    audioEngine.playGentleBoop(soundEnabled);
    setFreeBlocks((prev) => deleteFreeBlock(prev, selectedFreeBlockId));
    setSelectedFreeBlockId(null);
  };

  const handleClearFreeBlocks = () => {
    audioEngine.unlock();
    audioEngine.playTool(soundEnabled);
    setFreeBlocks([]);
    setSelectedFreeBlockId(null);
  };

  return (
    <div className="safe-pad relative flex min-h-dvh flex-col justify-between gap-3">
      {/* Top header */}
      <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={resolvePlaygroundUrl()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-b-4 border-sky-300 bg-white/90 px-3.5 py-1.5 text-sm font-black text-sky-700 shadow-xs transition-all hover:bg-sky-50 active:translate-y-0.5 active:border-b-2"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>乐园首页</span>
          </a>

          <div
            role="tablist"
            aria-label="玩法模式切换"
            className="inline-flex items-center rounded-full border-2 border-amber-200 bg-white/90 p-1 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'puzzle'}
              onClick={() => {
                audioEngine.playTool(soundEnabled);
                setMode('puzzle');
              }}
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-black transition-colors ${
                mode === 'puzzle'
                  ? 'bg-amber-400 text-amber-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Puzzle className="h-4 w-4" aria-hidden="true" />
              <span>拼图闯关</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'free'}
              onClick={() => {
                audioEngine.playTool(soundEnabled);
                setMode('free');
              }}
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-black transition-colors ${
                mode === 'free'
                  ? 'bg-emerald-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Blocks className="h-4 w-4" aria-hidden="true" />
              <span>自由搭积木</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div
            aria-label={`已收集 ${totalStars} 颗星星`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-amber-300 bg-amber-100/95 px-2 py-1.5 text-sm font-black text-amber-800 shadow-xs sm:px-3.5"
          >
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
            <span>{totalStars}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) audioEngine.playTap(true);
            }}
            aria-pressed={soundEnabled}
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border-2 border-b-4 px-2 py-1.5 text-sm font-black shadow-xs transition-all active:translate-y-0.5 active:border-b-2 sm:px-3.5 ${
              soundEnabled
                ? 'border-amber-300 border-b-amber-400 bg-amber-50 text-amber-800'
                : 'border-slate-300 border-b-slate-400 bg-white/85 text-slate-500'
            }`}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-amber-500" aria-hidden="true" />
                <span>音效开</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <span>音效关</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !voiceEnabled;
              setVoiceEnabled(next);
              if (!next) audioEngine.stopSpeech();
              else audioEngine.speakChinese('语音读词开启', true);
            }}
            aria-pressed={voiceEnabled}
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border-2 border-b-4 px-2 py-1.5 text-sm font-black shadow-xs transition-all active:translate-y-0.5 active:border-b-2 sm:px-3.5 ${
              voiceEnabled
                ? 'border-sky-300 border-b-sky-400 bg-sky-50 text-sky-800'
                : 'border-slate-300 border-b-slate-400 bg-white/85 text-slate-500'
            }`}
          >
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
            <span>{voiceEnabled ? '语音读词' : '读词关'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMusicEnabled(musicEnabled ? false : audioEngine.startMusic())}
            aria-label="背景音乐"
            aria-pressed={musicEnabled}
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border-2 border-b-4 px-2 py-1.5 text-sm font-black shadow-xs transition-all active:translate-y-0.5 active:border-b-2 sm:px-3.5 ${
              musicEnabled
                ? 'border-emerald-300 border-b-emerald-400 bg-emerald-50 text-emerald-800'
                : 'border-slate-300 border-b-slate-400 bg-white/85 text-slate-500'
            }`}
          >
            <Music2 className="h-4 w-4" aria-hidden="true" />
            <span>{musicEnabled ? '音乐开' : '音乐关'}</span>
          </button>
        </div>
      </header>

      {/* Main area */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-3">
        <div className="flex flex-col items-center text-center">
          <h1 className="text-2xl font-black tracking-tight text-slate-800 sm:text-3xl">
            积木拼图 · 宝宝形状乐园
          </h1>
          <p className="mt-0.5 text-sm font-bold text-slate-600 sm:text-base">
            {mode === 'puzzle'
              ? `${game.puzzle.emoji} 第 ${game.puzzleIndex + 1} 关：${game.puzzle.title} — ${game.puzzle.subtitle}`
              : '🎨 发挥想象力，用彩色木积木搭出自己的作品！'}
          </p>
        </div>

        {mode === 'puzzle' ? (
          <>
            {/* Theme level selector strip */}
            <nav
              aria-label="选择拼图主题关卡"
              className="flex items-center gap-2 overflow-x-auto pb-1"
            >
              {PUZZLES.map((item, idx) => {
                const isActive = idx === game.puzzleIndex;
                const isDone = completedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => startPuzzle(idx)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`inline-flex min-h-[46px] shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-b-4 px-3 py-1.5 text-sm font-black transition-all active:translate-y-0.5 active:border-b-2 ${
                      isActive
                        ? 'border-amber-500 bg-amber-300 text-amber-950 shadow-sm'
                        : 'border-amber-200 bg-white/90 text-slate-700 hover:bg-amber-50'
                    }`}
                  >
                    <span aria-hidden="true" className="text-lg">
                      {item.emoji}
                    </span>
                    <span>{item.title}</span>
                    {isDone && (
                      <Check
                        className="h-4 w-4 rounded-full bg-emerald-500 p-0.5 text-white"
                        aria-label="已完成"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Progress & encouragement banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-white/90 bg-white/85 px-4 py-2 shadow-xs">
              <p role="status" className="text-sm font-extrabold text-slate-700 sm:text-base">
                {bannerTip}
              </p>

              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-amber-700 sm:text-sm">
                  已拼 {placedCount}/{totalSlots}
                </span>
                <div className="h-3 w-24 overflow-hidden rounded-full bg-amber-100">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Puzzle Board + Pieces Tray */}
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.25fr_1fr]">
              <PuzzleBoard
                game={game}
                svgRef={svgRef}
                snapCandidateSlotId={snapCandidateSlotId}
                mismatchSlotId={mismatchSlotId}
                onSlotTap={handleSlotTap}
              />

              <section
                aria-label="积木托盘"
                className="flex flex-col gap-3 rounded-[28px] border-4 border-amber-200 bg-white/90 p-3.5 shadow-md sm:p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-black text-slate-800 sm:text-lg">
                    木积木托盘（{unplacedPieces.length} 块）
                  </h2>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleHint}
                      disabled={game.status !== 'playing' || unplacedPieces.length === 0}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-b-4 border-amber-400 bg-amber-100 px-3.5 py-1.5 text-sm font-black text-amber-900 transition-all hover:bg-amber-200 active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Lightbulb className="h-4 w-4 text-amber-600" aria-hidden="true" />
                      <span>提示</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetPuzzle}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-b-4 border-sky-300 bg-sky-50 px-3.5 py-1.5 text-sm font-black text-sky-800 transition-all hover:bg-sky-100 active:translate-y-0.5 active:border-b-2"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>重玩</span>
                    </button>
                  </div>
                </div>

                {unplacedPieces.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-3">
                    {unplacedPieces.map((piece) => {
                      const isSelected = game.selectedPieceId === piece.id;
                      const isHinted = game.hintedPieceId === piece.id;
                      const isBeingDragged =
                        dragSession?.isDragging && dragSession.piece.id === piece.id;
                      const label = getBlockSpeechLabel(piece.color, piece.shape);

                      return (
                        <button
                          key={piece.id}
                          type="button"
                          onClick={() => handleTrayPieceTap(piece)}
                          onPointerDown={(e) => handlePiecePointerDown(e, piece)}
                          onPointerMove={handlePiecePointerMove}
                          onPointerUp={(e) => finishDragSession(e.clientX, e.clientY)}
                          onPointerCancel={() => {
                            setDragSession(null);
                            setSnapCandidateSlotId(null);
                          }}
                          aria-pressed={isSelected}
                          aria-label={`${label} ${piece.partName} 积木`}
                          style={{
                            borderColor: isSelected || isHinted ? '#f59e0b' : COLOR_PALETTE[piece.color].highlight,
                          }}
                          className={`relative flex min-h-[96px] cursor-grab touch-none flex-col items-center justify-center gap-1 rounded-2xl border-3 border-b-6 p-2 transition-all active:cursor-grabbing ${
                            isSelected || isHinted
                              ? 'scale-103 bg-amber-50 ring-4 ring-amber-300'
                              : 'bg-amber-50/45 hover:bg-amber-50'
                          } ${isBeingDragged ? 'opacity-30' : 'opacity-100'}`}
                        >
                          {isHinted && (
                            <span
                              aria-hidden="true"
                              className="absolute top-1 right-1.5 text-sm"
                            >
                              ✨
                            </span>
                          )}
                          <StandaloneBlockSvg
                            shape={piece.shape}
                            color={piece.color}
                            width={piece.width}
                            height={piece.height}
                            rotation={piece.rotation}
                            className="h-14 w-16"
                          />
                          <span className="text-xs font-extrabold text-slate-700">
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex min-h-[140px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/70 p-4 text-center">
                    <span className="text-3xl" aria-hidden="true">
                      🎉
                    </span>
                    <p className="mt-1 text-base font-black text-emerald-800">
                      全部积木都拼好啦！
                    </p>
                  </div>
                )}
              </section>
            </div>
          </>
        ) : (
          <FreeBuildCanvas
            blocks={freeBlocks}
            selectedBlockId={selectedFreeBlockId}
            activeColor={activeFreeColor}
            onSelectColor={(color) => {
              audioEngine.playTap(soundEnabled);
              setActiveFreeColor(color);
            }}
            onSpawnBlock={handleSpawnFreeBlock}
            onSelectBlock={(id) => {
              setSelectedFreeBlockId(id);
              if (id) audioEngine.playTap(soundEnabled);
            }}
            onMoveBlock={handleMoveFreeBlock}
            onRotateSelected={handleRotateSelectedFreeBlock}
            onDeleteSelected={handleDeleteSelectedFreeBlock}
            onClearAll={handleClearFreeBlocks}
          />
        )}
      </main>

      {/* Floating dragged piece */}
      {dragSession?.isDragging && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 drop-shadow-xl"
          style={{
            left: dragSession.clientX,
            top: dragSession.clientY,
          }}
        >
          <StandaloneBlockSvg
            shape={dragSession.piece.shape}
            color={dragSession.piece.color}
            width={dragSession.piece.width}
            height={dragSession.piece.height}
            rotation={dragSession.piece.rotation}
            className="h-24 w-24 scale-110"
          />
        </div>
      )}

      {/* Victory celebration modal */}
      {mode === 'puzzle' && game.status === 'won' && (
        <VictoryModal
          puzzle={game.puzzle}
          totalStars={totalStars}
          onNextPuzzle={handleNextPuzzle}
          onReplay={handleResetPuzzle}
        />
      )}
    </div>
  );
}

export default App;

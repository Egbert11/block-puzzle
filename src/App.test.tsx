import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { PUZZLES, getBlockSpeechLabel } from './game/puzzles';
import { audioEngine } from './lib/audio';

vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

describe('Block Puzzle App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders home link, mode tabs, audio toggles, and all 8 puzzle themes', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: '积木拼图 · 宝宝形状乐园' })).toBeInTheDocument();

    const homeLink = screen.getByRole('link', { name: '乐园首页' });
    expect(homeLink).toHaveAttribute('href', 'https://game.kvlab.cn/');

    expect(screen.getByRole('tab', { name: '拼图闯关' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: '自由搭积木' })).toHaveAttribute('aria-selected', 'false');

    for (const puzzle of PUZZLES) {
      expect(screen.getByRole('button', { name: new RegExp(puzzle.title) })).toBeInTheDocument();
    }
  });

  it('supports tap-to-select, tap-to-place, hint, and completing a puzzle', () => {
    const speak = vi.spyOn(audioEngine, 'speakChinese').mockImplementation(() => {});
    render(<App />);

    const rocket = PUZZLES[0];
    const firstSlot = rocket.slots[0];
    const firstLabel = getBlockSpeechLabel(firstSlot.color, firstSlot.shape);
    const firstSlotName = `放置 ${firstSlot.partName} ${firstLabel}`;
    expect(screen.getByText('已拼 0/5')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: firstSlotName }));
    expect(speak).not.toHaveBeenCalled();

    // Tap Hint button, then place one piece and test Reset
    fireEvent.click(screen.getByRole('button', { name: '提示' }));
    expect(screen.getByRole('status')).toHaveTextContent('小提示');

    fireEvent.click(
      screen.getByRole('button', { name: `${firstLabel} ${firstSlot.partName} 积木` }),
    );
    fireEvent.click(screen.getByRole('button', { name: firstSlotName }));
    expect(screen.getByText('已拼 1/5')).toBeInTheDocument();

    // Reset back to 0/5
    fireEvent.click(screen.getByRole('button', { name: '重玩' }));
    expect(screen.getByText('已拼 0/5')).toBeInTheDocument();

    // Place all 5 pieces of the Rocket puzzle
    for (const slot of rocket.slots) {
      const label = getBlockSpeechLabel(slot.color, slot.shape);
      fireEvent.click(screen.getByRole('button', { name: `${label} ${slot.partName} 积木` }));
      const slotBtn = screen.getByRole('button', { name: `放置 ${slot.partName} ${label}` });
      fireEvent.click(slotBtn);
    }

    expect(screen.getByText('已拼 5/5')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '太棒啦！拼好啦！' })).toBeInTheDocument();
    expect(screen.getByText('星星总数：1 颗')).toBeInTheDocument();

    // Advance to next puzzle (Train)
    fireEvent.click(screen.getByRole('button', { name: '下一关' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/第 2 关：小火车/)).toBeInTheDocument();
    expect(speak.mock.calls).toEqual([
      ['试试把这块积木放进闪光的框框里。', true],
      ['一起来拼小火箭', true],
      [rocket.victorySpeech, true],
      ['一起来拼小火车', true],
    ]);
  });

  it('switches to Free Build mode and spawns, rotates, deletes, and clears blocks', () => {
    const speak = vi.spyOn(audioEngine, 'speakChinese').mockImplementation(() => {});
    render(<App />);

    fireEvent.click(screen.getByRole('tab', { name: '自由搭积木' }));
    expect(screen.getByRole('img', { name: '自由搭积木草地天空画板' })).toBeInTheDocument();

    // Select blue color and spawn a circle
    fireEvent.click(screen.getByRole('button', { name: '选择蓝色' }));
    fireEvent.click(screen.getByRole('button', { name: '添加蓝色圆形' }));

    expect(screen.getByRole('button', { name: '蓝色圆形 积木' })).toBeInTheDocument();

    const rotateBtn = screen.getByRole('button', { name: '转一转' });
    const deleteBtn = screen.getByRole('button', { name: '拿走这块' });
    const clearBtn = screen.getByRole('button', { name: '清空画板' });

    expect(rotateBtn).toBeEnabled();
    expect(deleteBtn).toBeEnabled();
    expect(clearBtn).toBeEnabled();

    fireEvent.click(rotateBtn);
    fireEvent.click(deleteBtn);
    expect(screen.queryByRole('button', { name: '蓝色圆形 积木' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '添加蓝色正方形' }));
    expect(screen.getByRole('button', { name: '蓝色正方形 积木' })).toBeInTheDocument();
    fireEvent.click(clearBtn);
    expect(screen.queryByRole('button', { name: '蓝色正方形 积木' })).not.toBeInTheDocument();
    expect(speak).not.toHaveBeenCalled();
  });

  it('toggles sound and voice controls safely', () => {
    const tapSpy = vi.spyOn(audioEngine, 'playTap').mockImplementation(() => {});
    const stopSpeechSpy = vi.spyOn(audioEngine, 'stopSpeech').mockImplementation(() => {});

    render(<App />);

    const soundBtn = screen.getByRole('button', { name: '音效开' });
    expect(soundBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(soundBtn);
    expect(screen.getByRole('button', { name: '音效关' })).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(screen.getByRole('button', { name: '音效关' }));
    expect(tapSpy).toHaveBeenCalledWith(true);

    const voiceBtn = screen.getByRole('button', { name: '语音开' });
    expect(voiceBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(voiceBtn);
    expect(stopSpeechSpy).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '语音关' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('plays music on demand and pauses it while the page is hidden', () => {
    const startMusic = vi.spyOn(audioEngine, 'startMusic').mockReturnValue(true);
    const stopMusic = vi.spyOn(audioEngine, 'stopMusic').mockImplementation(() => {});
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    render(<App />);

    const musicButton = screen.getByRole('button', { name: '背景音乐' });
    expect(musicButton).toHaveAttribute('aria-pressed', 'false');
    expect(startMusic).not.toHaveBeenCalled();

    fireEvent.click(musicButton);
    expect(musicButton).toHaveAttribute('aria-pressed', 'true');
    expect(startMusic).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: '音效开' }));
    fireEvent.click(screen.getByRole('tab', { name: '自由搭积木' }));
    expect(musicButton).toHaveAttribute('aria-pressed', 'true');
    expect(startMusic).toHaveBeenCalledTimes(1);
    expect(stopMusic).not.toHaveBeenCalled();

    hidden.mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    expect(stopMusic).toHaveBeenCalledTimes(1);

    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    expect(startMusic).toHaveBeenCalledTimes(2);

    fireEvent.click(musicButton);
    expect(musicButton).toHaveAttribute('aria-pressed', 'false');
    expect(stopMusic).toHaveBeenCalledTimes(2);
    fireEvent(document, new Event('visibilitychange'));
    expect(startMusic).toHaveBeenCalledTimes(2);
  });
});

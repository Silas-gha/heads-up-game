import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import { BUILTIN_DECKS } from '../data/decks';
import { DECK_CATEGORIES } from '../types/game';
import {
  DEFAULT_SETTINGS,
  loadCustomDecks,
  loadRecentDeckIds,
  loadSettings,
  pushRecentDeckId,
  saveCustomDecks,
  saveSettings,
} from '../utils/storage';

describe('Heads Up! PWA data & storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('covers all 27 required categories including Brands, Soccer, Anime, and Countries', () => {
    expect(DECK_CATEGORIES.length).toBe(27);
    const categoriesInDecks = new Set(BUILTIN_DECKS.map((d) => d.category));
    for (const cat of DECK_CATEGORIES) {
      expect(categoriesInDecks.has(cat)).toBe(true);
    }

    const ids = new Set<string>();
    for (const deck of BUILTIN_DECKS) {
      expect(ids.has(deck.id)).toBe(false);
      ids.add(deck.id);
      expect(deck.words.length).toBeGreaterThanOrEqual(40);
    }
  });

  it('persists custom decks, recent deck IDs, and settings in localStorage', () => {
    saveCustomDecks([
      {
        id: 'custom_1',
        title: 'Class Trivia',
        subtitle: 'School demo',
        category: 'Custom',
        emoji: '🎓',
        gradient: ['#111111', '#222222'],
        words: ['Algorithm', 'Compiler'],
        isCustom: true,
      },
    ]);
    expect(loadCustomDecks()).toHaveLength(1);
    expect(loadCustomDecks()[0].title).toBe('Class Trivia');

    pushRecentDeckId('soccer-world');
    pushRecentDeckId('anime-universe');
    expect(loadRecentDeckIds()).toEqual(['anime-universe', 'soccer-world']);

    saveSettings({
      ...DEFAULT_SETTINGS,
      roundDuration: 90,
      bonusSecondsPerCorrect: 3,
      timerMode: 'countdown',
      soundEnabled: false,
    });
    expect(loadSettings().roundDuration).toBe(90);
    expect(loadSettings().bonusSecondsPerCorrect).toBe(3);
    expect(loadSettings().soundEnabled).toBe(false);
  });
});

describe('Heads Up! PWA UI, time features & gameplay flow', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('filters by requested categories (Brands, Soccer, Anime, Countries)', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Brands' }));
    expect(screen.getByRole('heading', { name: 'Brands', level: 2 })).toBeInTheDocument();
    expect(screen.getByText('40 cards')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Soccer' }));
    expect(screen.getByRole('heading', { name: 'Soccer', level: 2 })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Anime' }));
    expect(screen.getByRole('heading', { name: 'Anime', level: 2 })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Countries' }));
    expect(screen.getByRole('heading', { name: 'Countries', level: 2 })).toBeInTheDocument();
  });

  it('lets player adjust duration before start, pause/resume, and earn bonus seconds', () => {
    vi.useFakeTimers();
    render(<App />);

    // Open Soccer deck preview and pick 90s + +3s bonus
    fireEvent.click(screen.getByRole('button', { name: 'Soccer' }));
    fireEvent.click(screen.getByRole('button', { name: /40 cards/i }));

    fireEvent.click(screen.getByRole('button', { name: '1:30' }));
    fireEvent.click(screen.getByRole('button', { name: '+3s' }));
    fireEvent.click(screen.getByRole('button', { name: /^Play$/i }));

    // Prepare screen also allows adjusting duration (+15s -> 1:45)
    expect(screen.getByText(/Place on forehead/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Increase duration' }));
    expect(screen.getByRole('button', { name: /Start \(1:45\)/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Start \(1:45\)/i }));

    // Advance countdown 3 -> 2 -> 1 -> 0 -> playing
    for (let i = 0; i < 4; i++) {
      act(() => {
        vi.advanceTimersByTime(900);
      });
    }

    expect(screen.getByLabelText('Round timer display')).toHaveTextContent('1:45');

    // Advance 2 seconds -> 1:43
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByLabelText('Round timer display')).toHaveTextContent('1:43');

    // Pause freezes timer and hides word behind Paused curtain
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByText('Paused')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByLabelText('Round timer display')).toHaveTextContent('1:43');

    // Resume and score Correct (+3s bonus -> 1:46)
    fireEvent.click(screen.getAllByRole('button', { name: 'Resume' })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Correct/i }));
    expect(screen.getByText('CORRECT!')).toBeInTheDocument();
    expect(screen.getByLabelText('Round timer display')).toHaveTextContent('1:46');

    act(() => {
      vi.advanceTimersByTime(520);
    });

    // Score Pass
    fireEvent.click(screen.getByRole('button', { name: /Pass/i }));
    expect(screen.getByText('PASS!')).toBeInTheDocument();

    // Finish early
    fireEvent.click(screen.getByRole('button', { name: 'FINISH' }));
    expect(screen.getByText('Time’s Up!')).toBeInTheDocument();
  });

  it('supports Untimed mode from the Prepare screen', () => {
    vi.useFakeTimers();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Anime' }));
    fireEvent.click(screen.getByRole('button', { name: /40 cards/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Play$/i }));

    fireEvent.click(screen.getByRole('button', { name: /Untimed/i }));
    fireEvent.click(screen.getByRole('button', { name: /Start \(Untimed\)/i }));

    for (let i = 0; i < 4; i++) {
      act(() => {
        vi.advanceTimersByTime(900);
      });
    }

    expect(screen.getByLabelText('Round timer display')).toHaveTextContent('0s');
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByLabelText('Round timer display')).toHaveTextContent('3s');
  });

  it('creates and saves a Custom Deck', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Create your first Custom Deck/i }));
    fireEvent.change(screen.getByPlaceholderText(/School Project Classics/i), {
      target: { value: 'Biology Study' },
    });
    const wordInput = screen.getByPlaceholderText(/Add your card/i);
    fireEvent.change(wordInput, { target: { value: 'Mitochondria' } });
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }));

    fireEvent.click(screen.getByRole('button', { name: /Save Deck \(1 cards\)/i }));
    expect(screen.getByRole('dialog', { name: 'Biology Study' })).toBeInTheDocument();
    expect(loadCustomDecks()[0].words).toEqual(['Mitochondria']);
  });
});

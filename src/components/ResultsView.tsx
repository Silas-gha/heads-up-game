import { Home, RotateCcw } from 'lucide-react';
import type { Deck, RoundWordEntry } from '../types/game';

interface ResultsViewProps {
  deck: Deck;
  history: RoundWordEntry[];
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export function ResultsView({ deck, history, onPlayAgain, onGoHome }: ResultsViewProps) {
  const correct = history.filter((h) => h.outcome === 'correct').length;
  const passed = history.filter((h) => h.outcome === 'pass').length;

  return (
    <main className="app-shell" style={{ maxWidth: 640 }}>
      <div
        className="modal-card"
        style={{ maxWidth: '100%', maxHeight: 'none', textAlign: 'center', marginTop: 20 }}
      >
        <div style={{ fontSize: '3rem' }}>{deck.emoji}</div>
        <h1 style={{ margin: '8px 0 4px' }}>Time’s Up!</h1>
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>{deck.title}</p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            margin: '20px 0',
          }}
        >
          <div style={{ padding: 16, borderRadius: 16, background: 'rgba(16, 185, 129, 0.16)' }}>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--green)' }}>{correct}</div>
            <small>Correct</small>
          </div>
          <div style={{ padding: 16, borderRadius: 16, background: 'rgba(245, 158, 11, 0.16)' }}>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--amber)' }}>{passed}</div>
            <small>Passed</small>
          </div>
        </div>

        <div className="results-list" style={{ textAlign: 'left' }}>
          {history.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No cards played in this round.</p>
          ) : (
            history.map((item, idx) => (
              <div key={`${item.word}-${idx}`} className={`result-row ${item.outcome}`}>
                <strong>{item.word}</strong>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  {item.outcome}
                </span>
              </div>
            ))
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
          <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={onGoHome}>
            <Home size={18} />
            <span>Decks</span>
          </button>
          <button type="button" className="btn-primary" style={{ flex: 2 }} onClick={onPlayAgain}>
            <RotateCcw size={18} />
            <span>Play again</span>
          </button>
        </div>
      </div>
    </main>
  );
}

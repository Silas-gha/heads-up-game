import { Edit3, Play, Trash2, X } from 'lucide-react';
import type { Deck, GameSettings } from '../types/game';
import { DurationControl } from './DurationControl';

interface DeckPreviewModalProps {
  deck: Deck;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onClose: () => void;
  onPlay: (deck: Deck) => void;
  onEditCustom?: (deck: Deck) => void;
  onDeleteCustom?: (deckId: string) => void;
}

export function DeckPreviewModal({
  deck,
  settings,
  onUpdateSettings,
  onClose,
  onPlay,
  onEditCustom,
  onDeleteCustom,
}: DeckPreviewModalProps) {
  const sampleWords = deck.words.slice(0, 6);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={deck.title}>
      <div className="modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '2rem' }}>{deck.emoji}</span>
            <div>
              <h2>{deck.title}</h2>
              <small style={{ color: 'var(--text-muted)' }}>
                {deck.category} • {deck.words.length} cards
              </small>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>{deck.subtitle}</p>

        <strong style={{ fontSize: '0.88rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
          Sample words
        </strong>
        <div className="sample-chips">
          {sampleWords.map((w) => (
            <span key={w} className="sample-chip">
              {w}
            </span>
          ))}
        </div>

        <DurationControl settings={settings} onUpdateSettings={onUpdateSettings} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
          <button type="button" className="btn-primary" onClick={() => onPlay(deck)} disabled={deck.words.length === 0}>
            <Play size={18} />
            <span>{deck.words.length === 0 ? 'Add Cards First' : 'Play'}</span>
          </button>

          {deck.isCustom && (
            <div style={{ display: 'flex', gap: 10 }}>
              {onEditCustom && (
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => onEditCustom(deck)}>
                  <Edit3 size={16} />
                  <span>Edit Cards</span>
                </button>
              )}
              {onDeleteCustom && (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ color: '#f87171' }}
                  onClick={() => onDeleteCustom(deck.id)}
                  aria-label="Delete deck"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

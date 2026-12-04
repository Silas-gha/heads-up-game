import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { Deck } from '../types/game';

interface CustomDeckModalProps {
  initialDeck?: Deck | null;
  onSave: (deck: Deck) => void;
  onClose: () => void;
}

const EMOJI_CHOICES = ['🎭', '✨', '🎓', '🔥', '🎮', '⚽', '🎬', '🍕'];

export function CustomDeckModal({ initialDeck, onSave, onClose }: CustomDeckModalProps) {
  const [title, setTitle] = useState(initialDeck?.title ?? '');
  const [subtitle, setSubtitle] = useState(initialDeck?.subtitle ?? 'Custom word deck');
  const [emoji, setEmoji] = useState(initialDeck?.emoji ?? '✨');
  const [words, setWords] = useState<string[]>(initialDeck?.words ?? []);
  const [draftWord, setDraftWord] = useState('');

  const addWord = () => {
    const trimmed = draftWord.trim();
    if (!trimmed) return;
    if (!words.includes(trimmed)) {
      setWords((prev) => [...prev, trimmed]);
    }
    setDraftWord('');
  };

  const handleBulkPaste = (raw: string) => {
    const parts = raw
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length > 1) {
      setWords((prev) => Array.from(new Set([...prev, ...parts])));
      setDraftWord('');
    } else {
      setDraftWord(raw);
    }
  };

  const handleSave = () => {
    if (!title.trim() || words.length === 0) return;
    const deck: Deck = {
      id: initialDeck?.id ?? `custom_${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim() || 'Custom deck',
      category: 'Custom',
      badge: 'NEW',
      emoji,
      gradient: initialDeck?.gradient ?? ['#6E3BFF', '#FF3B8D'],
      words,
      isCustom: true,
    };
    onSave(deck);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit Cards">
      <div className="modal-card">
        <div className="modal-header">
          <h2>{initialDeck ? 'Edit Cards' : 'Custom Deck'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label>
            <small style={{ color: 'var(--text-muted)' }}>Deck Title</small>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. School Project Classics"
              style={{
                width: '100%',
                marginTop: 4,
                padding: '10px 12px',
                borderRadius: 12,
                border: '1px solid var(--border)',
                background: 'var(--bg-card)',
                color: '#fff',
              }}
            />
          </label>

          <label>
            <small style={{ color: 'var(--text-muted)' }}>Description</small>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Short description"
              style={{
                width: '100%',
                marginTop: 4,
                padding: '10px 12px',
                borderRadius: 12,
                border: '1px solid var(--border)',
                background: 'var(--bg-card)',
                color: '#fff',
              }}
            />
          </label>

          <div>
            <small style={{ color: 'var(--text-muted)' }}>Icon</small>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              {EMOJI_CHOICES.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  style={{
                    fontSize: '1.4rem',
                    padding: '6px 10px',
                    borderRadius: 12,
                    background: emoji === em ? 'var(--accent)' : 'var(--bg-card)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <input
              type="text"
              value={draftWord}
              onChange={(e) => handleBulkPaste(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addWord();
                }
              }}
              placeholder="Add your card... (or paste comma/newline list)"
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: 12,
                border: '1px solid var(--border)',
                background: 'var(--bg-card)',
                color: '#fff',
              }}
            />
            <button type="button" className="btn-secondary" onClick={addWord}>
              <Plus size={16} />
              <span>Add</span>
            </button>
          </div>

          <div style={{ maxHeight: 190, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {words.length === 0 && (
              <small style={{ color: 'var(--text-muted)' }}>No cards yet. Add at least 1 card to play.</small>
            )}
            {words.map((w, idx) => (
              <div
                key={`${w}-${idx}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.06)',
                }}
              >
                <span>{w}</span>
                <button
                  type="button"
                  onClick={() => setWords((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label={`Remove ${w}`}
                >
                  <Trash2 size={15} color="#f87171" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn-primary"
            disabled={!title.trim() || words.length === 0}
            onClick={handleSave}
            style={{ opacity: !title.trim() || words.length === 0 ? 0.5 : 1 }}
          >
            Save Deck ({words.length} cards)
          </button>
        </div>
      </div>
    </div>
  );
}

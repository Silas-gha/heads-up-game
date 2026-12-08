import { useEffect, useState } from 'react';
import { BookOpen, Film, Settings, Trash2, X } from 'lucide-react';
import type { GameSettings, ReplayClip } from '../types/game';
import { deleteReplayClip, loadReplayClips } from '../utils/storage';
import { DurationControl } from './DurationControl';

export type MenuTab = 'menu' | 'howto' | 'settings' | 'replays';

interface MenuModalProps {
  initialTab?: MenuTab;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onClose: () => void;
}

const TUTORIAL_STEPS = [
  {
    title: 'Select a Deck',
    body: 'Choose a deck to play from 27+ themed options—including Brands, Soccer, Anime, Countries, and Custom Decks.',
  },
  {
    title: 'Hold & Guess',
    body: 'Place your phone on your forehead so friends can see the word. They’ll act or give hints to help you guess.',
  },
  {
    title: 'Tilt to Answer',
    body: 'Tilt down to score Correct and move to the next word. Tap Pass to skip. On Windows, use ↓ / ↑ keys or tap buttons.',
  },
  {
    title: 'Be quick!',
    body: 'Set any round duration (10s–300s) or Untimed mode before you start. Guess as many as you can before time runs out!',
  },
];

export function MenuModal({ initialTab = 'menu', settings, onUpdateSettings, onClose }: MenuModalProps) {
  const [tab, setTab] = useState<MenuTab>(initialTab);
  const [tutorialIdx, setTutorialIdx] = useState(0);
  const [replays, setReplays] = useState<ReplayClip[]>([]);
  const [activeReplayUrl, setActiveReplayUrl] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (tab !== 'replays') return;
    loadReplayClips().then(setReplays);
  }, [tab]);

  useEffect(() => {
    return () => {
      if (activeReplayUrl) URL.revokeObjectURL(activeReplayUrl);
    };
  }, [activeReplayUrl]);

  const handlePlayReplay = (clip: ReplayClip) => {
    if (activeReplayUrl) URL.revokeObjectURL(activeReplayUrl);
    setActiveReplayUrl(URL.createObjectURL(clip.blob));
  };

  const handleDeleteReplay = async (id: string) => {
    await deleteReplayClip(id);
    setReplays((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="modal-card">
        <div className="modal-header">
          <h2>
            {tab === 'menu' && 'Menu'}
            {tab === 'howto' && 'How to Play'}
            {tab === 'settings' && 'Settings'}
            {tab === 'replays' && 'Replays'}
          </h2>
          <div style={{ display: 'flex', gap: 8 }}>
            {tab !== 'menu' && (
              <button type="button" className="icon-btn" onClick={() => setTab('menu')}>
                Back
              </button>
            )}
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        {tab === 'menu' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => {
                setTutorialIdx(0);
                setTab('howto');
              }}
            >
              <BookOpen size={18} />
              <span>How to Play</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => setTab('replays')}
            >
              <Film size={18} />
              <span>Replays (Local Videos)</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => setTab('settings')}
            >
              <Settings size={18} />
              <span>Settings</span>
            </button>
            <p style={{ marginTop: 10, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              School Project Local Edition • No analytics, accounts, or third-party trackers. Installable as a PWA on iOS &amp; Android when served over HTTPS.
            </p>
          </div>
        )}

        {tab === 'howto' && (
          <div>
            <div style={{ padding: 18, borderRadius: 16, background: 'var(--bg-card)', marginBottom: 16 }}>
              <small style={{ color: 'var(--accent-pink)', fontWeight: 800 }}>
                STEP {tutorialIdx + 1} OF {TUTORIAL_STEPS.length}
              </small>
              <h3 style={{ margin: '6px 0 8px' }}>{TUTORIAL_STEPS[tutorialIdx].title}</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>{TUTORIAL_STEPS[tutorialIdx].body}</p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {tutorialIdx < TUTORIAL_STEPS.length - 1 ? (
                <button type="button" className="btn-primary" onClick={() => setTutorialIdx((i) => i + 1)}>
                  Next
                </button>
              ) : (
                <button type="button" className="btn-primary" onClick={onClose}>
                  Close
                </button>
              )}
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div>
            <DurationControl settings={settings} onUpdateSettings={onUpdateSettings} />

            <div className="setting-row">
              <div>
                <strong>Sound Effects</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Countdown, chimes, and round bell</div>
              </div>
              <button
                type="button"
                className={`toggle-btn ${settings.soundEnabled ? 'on' : ''}`}
                onClick={() => onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
              >
                {settings.soundEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="setting-row">
              <div>
                <strong>Tilt Controls</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tilt phone down to score Correct</div>
              </div>
              <button
                type="button"
                className={`toggle-btn ${settings.tiltEnabled ? 'on' : ''}`}
                onClick={() => onUpdateSettings({ ...settings, tiltEnabled: !settings.tiltEnabled })}
              >
                {settings.tiltEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="setting-row" style={{ borderBottom: 'none' }}>
              <div>
                <strong>Camera Reaction Recording</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Saved locally only (max 10 clips)</div>
              </div>
              <button
                type="button"
                className={`toggle-btn ${settings.cameraEnabled ? 'on' : ''}`}
                onClick={() => onUpdateSettings({ ...settings, cameraEnabled: !settings.cameraEnabled })}
              >
                {settings.cameraEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        )}

        {tab === 'replays' && (
          <div>
            {activeReplayUrl && (
              <video
                src={activeReplayUrl}
                controls
                autoPlay
                style={{ width: '100%', borderRadius: 14, marginBottom: 14, background: '#000' }}
              />
            )}
            {replays.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>
                No replays yet. Enable <strong>Camera Reaction Recording</strong> in Settings to save local gameplay clips.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {replays.map((clip) => (
                  <div
                    key={clip.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: 12,
                      borderRadius: 12,
                      background: 'rgba(255,255,255,0.06)',
                    }}
                  >
                    <button type="button" style={{ textAlign: 'left', flex: 1 }} onClick={() => handlePlayReplay(clip)}>
                      <strong>{clip.deckTitle}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Score: {clip.score} • {new Date(clip.createdAt).toLocaleString()}
                      </div>
                    </button>
                    <button type="button" onClick={() => handleDeleteReplay(clip.id)} aria-label="Delete replay">
                      <Trash2 size={16} color="#f87171" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

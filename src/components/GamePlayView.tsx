import { useEffect, useRef } from 'react';
import { Check, Pause, Play, SkipForward, Video, X } from 'lucide-react';
import type { Deck, GameSettings, RoundWordEntry } from '../types/game';
import { formatSeconds, useGameRound } from '../hooks/useGameRound';
import { useTiltControls } from '../hooks/useTiltControls';
import { useReactionRecorder } from '../hooks/useReactionRecorder';
import { DurationControl } from './DurationControl';

interface GamePlayViewProps {
  deck: Deck;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onExit: () => void;
  onComplete: (history: RoundWordEntry[]) => void;
}

export function GamePlayView({
  deck,
  settings,
  onUpdateSettings,
  onExit,
  onComplete,
}: GamePlayViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const recorder = useReactionRecorder(settings.cameraEnabled);

  const handleFinish = async (finalHistory: RoundWordEntry[]) => {
    if (settings.cameraEnabled) {
      const score = finalHistory.filter((h) => h.outcome === 'correct').length;
      const passed = finalHistory.filter((h) => h.outcome === 'pass').length;
      await recorder.stopAndSaveRecording({
        deckId: deck.id,
        deckTitle: deck.title,
        score,
        passed,
      });
    }
    onComplete(finalHistory);
  };

  const round = useGameRound({
    words: deck.words,
    durationSeconds: settings.roundDuration,
    timerMode: settings.timerMode,
    bonusSecondsPerCorrect: settings.bonusSecondsPerCorrect,
    soundEnabled: settings.soundEnabled,
    onFinish: handleFinish,
  });

  const tilt = useTiltControls({
    enabled: settings.tiltEnabled,
    active: round.phase === 'playing' && !round.isPaused,
    onTrigger: round.recordOutcome,
  });

  useEffect(() => {
    if (videoRef.current && recorder.stream) {
      videoRef.current.srcObject = recorder.stream;
    }
  }, [recorder.stream]);

  const handleStart = async () => {
    if (settings.tiltEnabled && tilt.permission === 'unknown') {
      await tilt.requestPermission();
    }
    let stream: MediaStream | null = null;
    if (settings.cameraEnabled) {
      stream = await recorder.prepareCamera();
      await recorder.startRecording(stream);
    }
    round.startCountdown();
  };

  const handleCancel = () => {
    recorder.stopStream();
    onExit();
  };

  const bgStyle = {
    background: `linear-gradient(135deg, ${deck.gradient[0]}, ${deck.gradient[1]})`,
  };

  const flashClass =
    round.flashOutcome === 'correct' ? 'flash-correct' : round.flashOutcome === 'pass' ? 'flash-pass' : '';

  const correctCount = round.history.filter((h) => h.outcome === 'correct').length;
  const isUntimed = settings.timerMode === 'untimed';
  const progressPct = isUntimed
    ? 100
    : Math.min(100, Math.max(0, (round.timeLeft / Math.max(1, settings.roundDuration)) * 100));

  return (
    <section className={`gameplay-screen ${flashClass}`} style={bgStyle} aria-label="Gameplay">
      {round.phase === 'playing' && !isUntimed && (
        <div className="timer-progress-track" aria-hidden="true">
          <div className="timer-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      )}

      <div className="gameplay-hud">
        <button type="button" className="icon-btn" onClick={handleCancel}>
          <X size={18} />
          <span>{round.phase === 'playing' ? 'Cancel' : 'Back'}</span>
        </button>

        {round.phase === 'playing' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              className={`timer-badge ${!isUntimed && round.timeLeft <= 5 && !round.isPaused ? 'urgent' : ''}`}
              aria-label="Round timer display"
            >
              {isUntimed
                ? formatSeconds(round.elapsedSeconds)
                : round.timeLeft === 0
                  ? 'END'
                  : formatSeconds(round.timeLeft)}
            </div>
            {round.bonusBadge && (
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  background: '#10b981',
                  fontWeight: 900,
                  fontSize: '0.9rem',
                }}
              >
                +{round.bonusBadge}s
              </span>
            )}
          </div>
        )}

        {round.phase === 'playing' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="icon-btn"
              onClick={round.togglePause}
              aria-label={round.isPaused ? 'Resume' : 'Pause'}
            >
              {round.isPaused ? <Play size={16} /> : <Pause size={16} />}
              <span>{round.isPaused ? 'Resume' : 'Pause'}</span>
            </button>
            <button type="button" className="icon-btn" onClick={round.finishEarly}>
              <span>FINISH</span>
            </button>
          </div>
        ) : (
          <div style={{ fontWeight: 700 }}>
            {deck.emoji} {deck.title}
          </div>
        )}
      </div>

      {round.phase === 'prepare' && (
        <div className="word-stage">
          <div style={{ fontSize: '3rem', marginBottom: 8 }}>{deck.emoji}</div>
          <h2 className="word-text" style={{ fontSize: 'clamp(1.7rem, 4.5vw, 2.7rem)', margin: '0 0 8px' }}>
            Place on forehead
          </h2>
          <p style={{ maxWidth: 460, fontSize: '0.98rem', opacity: 0.92, margin: '0 0 12px' }}>
            Tilt <strong>DOWN</strong> (or press <strong>↓ / C</strong>) for Correct, and tap <strong>Pass</strong>{' '}
            (or press <strong>↑ / P</strong>) to Pass!
          </p>

          <DurationControl settings={settings} onUpdateSettings={onUpdateSettings} compact />

          {settings.cameraEnabled && (
            <p style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.9rem', opacity: 0.9 }}>
              <Video size={16} />
              <span>Reaction camera will record this round locally</span>
            </p>
          )}
          {recorder.error && <p style={{ color: '#fecaca' }}>{recorder.error}</p>}

          <button
            type="button"
            className="btn-primary"
            style={{ maxWidth: 280, background: 'rgba(0,0,0,0.38)', border: '2px solid #fff', marginTop: 8 }}
            onClick={handleStart}
          >
            {isUntimed ? 'Start (Untimed)' : `Start (${formatSeconds(settings.roundDuration)})`}
          </button>
        </div>
      )}

      {round.phase === 'countdown' && (
        <div className="word-stage">
          <div className="word-text" style={{ fontSize: 'clamp(4rem, 14vw, 8rem)' }}>
            {round.countdown > 0 ? round.countdown : 'Go!'}
          </div>
          <p style={{ opacity: 0.9, fontWeight: 700 }}>Get ready...</p>
        </div>
      )}

      {round.phase === 'playing' && (
        <>
          <div className="word-stage">
            {round.isPaused ? (
              <div className="paused-curtain">
                <h2 style={{ margin: 0, fontSize: '2rem' }}>Paused</h2>
                <p style={{ margin: 0, opacity: 0.85 }}>Word hidden so no one peeks!</p>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ width: 'auto', padding: '12px 24px' }}
                  onClick={round.togglePause}
                >
                  <Play size={18} />
                  <span>Resume</span>
                </button>
              </div>
            ) : round.flashOutcome ? (
              <div className="word-text">{round.flashOutcome === 'correct' ? 'CORRECT!' : 'PASS!'}</div>
            ) : (
              <div className="word-text">{round.currentWord}</div>
            )}
            <p style={{ marginTop: 18, opacity: 0.85, fontWeight: 700 }}>Score: {correctCount}</p>
          </div>

          <div className="gameplay-controls">
            <button
              type="button"
              className="action-pad pass"
              disabled={round.isPaused}
              onClick={() => round.recordOutcome('pass')}
            >
              <SkipForward size={20} />
              <span>Pass (↑)</span>
            </button>
            <button
              type="button"
              className="action-pad correct"
              disabled={round.isPaused}
              onClick={() => round.recordOutcome('correct')}
            >
              <Check size={20} />
              <span>Correct (↓)</span>
            </button>
          </div>
        </>
      )}

      {settings.cameraEnabled && recorder.stream && (
        <video ref={videoRef} className="pip-video" autoPlay muted playsInline />
      )}
    </section>
  );
}

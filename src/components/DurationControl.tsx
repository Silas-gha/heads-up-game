import { Clock, Infinity as InfinityIcon, Minus, Plus } from 'lucide-react';
import type { GameSettings } from '../types/game';
import { clampRoundDuration, MAX_ROUND_DURATION, MIN_ROUND_DURATION } from '../utils/storage';
import { formatSeconds } from '../hooks/useGameRound';

interface DurationControlProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  compact?: boolean;
}

const PRESETS = [30, 60, 90, 120, 180] as const;

export function DurationControl({ settings, onUpdateSettings, compact = false }: DurationControlProps) {
  const isUntimed = settings.timerMode === 'untimed';

  const setDuration = (sec: number) => {
    onUpdateSettings({
      ...settings,
      timerMode: 'countdown',
      roundDuration: clampRoundDuration(sec),
    });
  };

  return (
    <div className={`duration-panel ${compact ? 'compact' : ''}`}>
      <div className="duration-header">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.88rem' }}>
          <Clock size={15} />
          <span>Round Timer</span>
        </span>
        <span className="duration-readout">
          {isUntimed ? 'Untimed' : formatSeconds(settings.roundDuration)}
        </span>
      </div>

      <div className="duration-presets" role="group" aria-label="Round duration presets">
        {PRESETS.map((sec) => (
          <button
            key={sec}
            type="button"
            className={`toggle-btn ${!isUntimed && settings.roundDuration === sec ? 'on' : ''}`}
            onClick={() => setDuration(sec)}
          >
            {formatSeconds(sec)}
          </button>
        ))}
        <button
          type="button"
          className={`toggle-btn ${isUntimed ? 'on' : ''}`}
          onClick={() =>
            onUpdateSettings({
              ...settings,
              timerMode: isUntimed ? 'countdown' : 'untimed',
            })
          }
          title="Play with elapsed stopwatch instead of countdown"
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <InfinityIcon size={13} />
            <span>Untimed</span>
          </span>
        </button>
      </div>

      {!isUntimed && (
        <div className="duration-stepper-row">
          <button
            type="button"
            className="stepper-btn"
            aria-label="Decrease duration"
            disabled={settings.roundDuration <= MIN_ROUND_DURATION}
            onClick={() => setDuration(settings.roundDuration - 15)}
          >
            <Minus size={15} />
            <span>15s</span>
          </button>

          <input
            type="range"
            min={MIN_ROUND_DURATION}
            max={MAX_ROUND_DURATION}
            step={5}
            value={settings.roundDuration}
            onChange={(e) => setDuration(Number(e.target.value))}
            aria-label="Custom round duration in seconds"
            className="duration-slider"
          />

          <button
            type="button"
            className="stepper-btn"
            aria-label="Increase duration"
            disabled={settings.roundDuration >= MAX_ROUND_DURATION}
            onClick={() => setDuration(settings.roundDuration + 15)}
          >
            <Plus size={15} />
            <span>15s</span>
          </button>
        </div>
      )}

      {!compact && !isUntimed && (
        <div className="bonus-row">
          <span style={{ fontSize: '0.82rem', opacity: 0.85 }}>Bonus time per Correct</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {([0, 3, 5] as const).map((bonus) => (
              <button
                key={bonus}
                type="button"
                className={`toggle-btn ${settings.bonusSecondsPerCorrect === bonus ? 'on' : ''}`}
                onClick={() => onUpdateSettings({ ...settings, bonusSecondsPerCorrect: bonus })}
              >
                {bonus === 0 ? 'Off' : `+${bonus}s`}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

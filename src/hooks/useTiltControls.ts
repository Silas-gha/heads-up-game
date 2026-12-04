import { useCallback, useEffect, useRef, useState } from 'react';
import type { WordOutcome } from '../types/game';

type TiltPermissionState = 'unknown' | 'granted' | 'denied' | 'unsupported';

interface UseTiltControlsOptions {
  enabled: boolean;
  active: boolean;
  onTrigger: (outcome: WordOutcome) => void;
}

export function useTiltControls({ enabled, active, onTrigger }: UseTiltControlsOptions) {
  const [permission, setPermission] = useState<TiltPermissionState>(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return 'unsupported';
    const DevOrient = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    return typeof DevOrient?.requestPermission === 'function' ? 'unknown' : 'granted';
  });

  const armedRef = useRef(true);

  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setPermission('unsupported');
      return false;
    }
    const DevOrient = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<'granted' | 'denied'> };
    if (typeof DevOrient?.requestPermission === 'function') {
      try {
        const res = await DevOrient.requestPermission();
        setPermission(res);
        return res === 'granted';
      } catch {
        setPermission('denied');
        return false;
      }
    }
    setPermission('granted');
    return true;
  }, []);

  // Device orientation listener (forehead tilt: gamma/beta depending on orientation)
  useEffect(() => {
    if (!enabled || !active || permission !== 'granted') return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      const beta = e.beta ?? 0;
      const gamma = e.gamma ?? 0;
      const isLandscape = window.innerWidth > window.innerHeight;
      const tiltAngle = isLandscape ? gamma : beta - 90;

      // Neutral upright on forehead: ~0 deg (or gamma ~ ±90 in landscape)
      // For broad mobile compatibility, use normalized delta around horizontal forehead hold:
      const effectiveAngle = isLandscape
        ? (gamma > 0 ? gamma - 90 : gamma + 90)
        : tiltAngle;

      if (!armedRef.current) {
        if (Math.abs(effectiveAngle) < 18) {
          armedRef.current = true;
        }
        return;
      }

      // Tilt forward/down -> Correct; Tilt back/up -> Pass
      if (effectiveAngle > 34) {
        armedRef.current = false;
        onTrigger('correct');
      } else if (effectiveAngle < -34) {
        armedRef.current = false;
        onTrigger('pass');
      }
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [active, enabled, onTrigger, permission]);

  // Keyboard shortcuts for testing & playing on Windows
  useEffect(() => {
    if (!active) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key.toLowerCase() === 'c') {
        e.preventDefault();
        onTrigger('correct');
      } else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        onTrigger('pass');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [active, onTrigger]);

  return { permission, requestPermission };
}

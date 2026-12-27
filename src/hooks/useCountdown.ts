import { useEffect, useState } from 'react';

interface CountdownState {
  secondsLeft: number;
  isExpired: boolean;
  progressPercent: number;
}

/**
 * Counts down to an absolute timestamp. `totalSeconds` is only used to size the
 * progress bar, so a 30 second code and a 60 minute file window can share it.
 */
export function useCountdown(expiresAt: number | null, totalSeconds = 30): CountdownState {
  const computeRemaining = (target: number | null): number => {
    if (!target) return 0;
    return Math.max(0, Math.ceil((target - Date.now()) / 1000));
  };

  const [secondsLeft, setSecondsLeft] = useState<number>(() => computeRemaining(expiresAt));

  useEffect(() => {
    setSecondsLeft(computeRemaining(expiresAt));
    if (!expiresAt) return;

    const timer = window.setInterval(() => {
      const next = computeRemaining(expiresAt);
      setSecondsLeft(next);
      if (next <= 0) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [expiresAt]);

  const progressPercent = Math.min(
    100,
    Math.max(0, (secondsLeft / Math.max(1, totalSeconds)) * 100)
  );

  return {
    secondsLeft,
    isExpired: Boolean(expiresAt) && secondsLeft <= 0,
    progressPercent,
  };
}

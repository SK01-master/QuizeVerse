import { useEffect, useRef } from 'react';

interface UseCountdownOptions {
  seconds: number;
  running: boolean;
  resetKey: string | number;
  onExpire: () => void;
  onTick?: (remaining: number) => void;
}

export function useCountdown({
  seconds,
  running,
  resetKey,
  onExpire,
  onTick,
}: UseCountdownOptions) {
  const expireRef = useRef(onExpire);
  const tickRef = useRef(onTick);
  expireRef.current = onExpire;
  tickRef.current = onTick;

  useEffect(() => {
    if (!running || seconds <= 0) return;

    let remaining = seconds;
    tickRef.current?.(remaining);

    const id = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        window.clearInterval(id);
        tickRef.current?.(0);
        expireRef.current();
      } else {
        tickRef.current?.(remaining);
      }
    }, 1000);

    return () => window.clearInterval(id);
    // Reset cleanly whenever question key, running flag, or duration changes
  }, [seconds, running, resetKey]);
}

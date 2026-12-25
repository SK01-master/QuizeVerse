import { useCallback, useState, type CSSProperties, type MouseEvent } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface TiltState {
  rotateX: number;
  rotateY: number;
  shineX: number;
  shineY: number;
  active: boolean;
}

const INITIAL: TiltState = {
  rotateX: 0,
  rotateY: 0,
  shineX: 50,
  shineY: 50,
  active: false,
};

export function useTilt(maxDeg = 10) {
  const reducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState<TiltState>(INITIAL);

  const onMouseMove = useCallback(
    (e: MouseEvent<HTMLElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      setTilt({
        rotateX: reducedMotion ? 0 : (0.5 - py) * maxDeg * 2,
        rotateY: reducedMotion ? 0 : (px - 0.5) * maxDeg * 2,
        shineX: Math.round(px * 100),
        shineY: Math.round(py * 100),
        active: true,
      });
    },
    [maxDeg, reducedMotion],
  );

  const onMouseLeave = useCallback(() => {
    setTilt(INITIAL);
  }, []);

  const style: CSSProperties = {
    transform: reducedMotion
      ? undefined
      : `perspective(1000px) rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg) translateZ(${tilt.active ? 6 : 0}px)`,
    transition: tilt.active
      ? 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
      : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
    transformStyle: 'preserve-3d',
  };

  return { style, tilt, onMouseMove, onMouseLeave };
}

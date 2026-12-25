import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ReactionType } from '@/types';

interface ParticleFieldProps {
  color: string;
  accentColor: string;
  count: number;
  reaction: ReactionType;
  reducedMotion: boolean;
}

export function ParticleField({
  color,
  accentColor,
  count,
  reaction,
  reducedMotion,
}: ParticleFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const burstRef = useRef(0);
  const prevReactionRef = useRef<ReactionType>('idle');

  const { positions, basePositions, velocities } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      const r = 3.2 + Math.random() * 7.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      const z = r * Math.cos(phi) - 1.5;

      const idx = i * 3;
      pos[idx] = x;
      pos[idx + 1] = y;
      pos[idx + 2] = z;

      base[idx] = x;
      base[idx + 1] = y;
      base[idx + 2] = z;

      const len = Math.max(0.001, Math.hypot(x, y, z));
      vel[idx] = (x / len) * (1.2 + Math.random() * 1.4);
      vel[idx + 1] = (y / len) * (1.2 + Math.random() * 1.4);
      vel[idx + 2] = (z / len) * (0.6 + Math.random() * 0.8);
    }

    return { positions: pos, basePositions: base, velocities: vel };
  }, [count]);

  const targetColor = useMemo(() => {
    if (reaction === 'correct' || reaction === 'celebrate') return new THREE.Color('#34d399');
    if (reaction === 'wrong') return new THREE.Color('#fb7185');
    return new THREE.Color(color).lerp(new THREE.Color(accentColor), 0.35);
  }, [reaction, color, accentColor]);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;

    if (reaction !== prevReactionRef.current) {
      if (reaction !== 'idle') {
        burstRef.current = reaction === 'celebrate' ? 1.4 : 0.95;
      }
      prevReactionRef.current = reaction;
    }

    burstRef.current = Math.max(0, burstRef.current - delta * 1.45);

    const mat = pts.material as THREE.PointsMaterial;
    mat.color.lerp(targetColor, Math.min(1, delta * 5));

    if (!reducedMotion) {
      pts.rotation.y += delta * (0.045 + burstRef.current * 0.25);
      pts.rotation.x = Math.sin(state.clock.elapsedTime * 0.18) * 0.08;
    }

    const posAttr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const t = state.clock.elapsedTime;
    const burst = burstRef.current;

    for (let i = 0; i < count; i += 1) {
      const idx = i * 3;
      const bx = basePositions[idx] ?? 0;
      const by = basePositions[idx + 1] ?? 0;
      const bz = basePositions[idx + 2] ?? 0;
      const vx = velocities[idx] ?? 0;
      const vy = velocities[idx + 1] ?? 0;
      const vz = velocities[idx + 2] ?? 0;

      const drift = reducedMotion ? 0 : Math.sin(t * 0.65 + i * 0.27) * 0.12;
      arr[idx] = bx + vx * burst;
      arr[idx + 1] = by + drift + vy * burst;
      arr[idx + 2] = bz + vz * burst;
    }

    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.07}
        color={color}
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

import { useRef, useMemo, type MutableRefObject, type Ref } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import type { ReactionType } from '@/types';

interface KnowledgeOrbProps {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  reaction: ReactionType;
  reducedMotion: boolean;
  mouseRef: MutableRefObject<{ x: number; y: number }>;
  scale?: number;
}

export function KnowledgeOrb({
  primaryColor,
  secondaryColor,
  accentColor,
  reaction,
  reducedMotion,
  mouseRef,
  scale = 1,
}: KnowledgeOrbProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const coreMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);

  const primary = useMemo(() => new THREE.Color(primaryColor), [primaryColor]);
  const secondary = useMemo(() => new THREE.Color(secondaryColor), [secondaryColor]);
  const accent = useMemo(() => new THREE.Color(accentColor), [accentColor]);

  const reactionTint = useMemo(() => {
    if (reaction === 'correct' || reaction === 'celebrate') return new THREE.Color('#2dd4bf');
    if (reaction === 'wrong') return new THREE.Color('#fb7185');
    return primary;
  }, [reaction, primary]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const t = state.clock.elapsedTime;
    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    const targetRotY = mx * 0.45 + (reducedMotion ? 0 : t * 0.16);
    const targetRotX = my * 0.28 + (reducedMotion ? 0 : Math.sin(t * 0.35) * 0.1);

    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, Math.min(1, delta * 3));
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, Math.min(1, delta * 3));

    const pulseScale =
      reaction === 'celebrate'
        ? 1.12 + Math.sin(t * 6) * 0.04
        : reaction === 'correct'
          ? 1.08
          : reaction === 'wrong'
            ? 0.96
            : 1;

    const s = scale * pulseScale;
    group.scale.lerp(new THREE.Vector3(s, s, s), Math.min(1, delta * 4));

    if (ringARef.current && !reducedMotion) {
      ringARef.current.rotation.z += delta * 0.28;
      ringARef.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.4) * 0.12;
    }
    if (ringBRef.current && !reducedMotion) {
      ringBRef.current.rotation.y -= delta * 0.22;
      ringBRef.current.rotation.z = -Math.PI * 0.25 + Math.cos(t * 0.3) * 0.12;
    }
    if (coreMatRef.current) {
      coreMatRef.current.color.lerp(reactionTint, Math.min(1, delta * 4));
    }
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.4}
      rotationIntensity={reducedMotion ? 0 : 0.22}
      floatIntensity={reducedMotion ? 0 : 0.45}
    >
      <group ref={groupRef}>
        {/* Liquid-glass core orb */}
        <mesh>
          <icosahedronGeometry args={[1.45, 5]} />
          <MeshDistortMaterial
            ref={coreMatRef as unknown as Ref<never>}
            color={primaryColor}
            emissive={secondary}
            emissiveIntensity={0.28}
            roughness={0.14}
            metalness={0.18}
            distort={reducedMotion ? 0.08 : 0.34}
            speed={reducedMotion ? 0.4 : 1.8}
            clearcoat={1}
            clearcoatRoughness={0.1}
            transparent
            opacity={0.92}
          />
        </mesh>

        {/* Outer translucent halo shell */}
        <mesh scale={1.18}>
          <sphereGeometry args={[1.45, 32, 32]} />
          <meshBasicMaterial
            color={accent}
            transparent
            opacity={0.08}
            depthWrite={false}
          />
        </mesh>

        {/* Orbiting Ring A */}
        <mesh ref={ringARef}>
          <torusGeometry args={[2.15, 0.032, 16, 100]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={primary}
            emissiveIntensity={0.8}
            roughness={0.18}
            metalness={0.6}
            transparent
            opacity={0.82}
          />
        </mesh>

        {/* Orbiting Ring B */}
        <mesh ref={ringBRef}>
          <torusGeometry args={[2.55, 0.02, 16, 100]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accent}
            emissiveIntensity={0.65}
            roughness={0.25}
            metalness={0.45}
            transparent
            opacity={0.62}
          />
        </mesh>

        {/* Orbiting crystal satellites */}
        {[0, 1, 2, 3].map((i) => {
          const angle = (i / 4) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 2.25, Math.sin(angle * 2) * 0.65, Math.sin(angle) * 2.25]}
            >
              <octahedronGeometry args={[0.14 + (i % 2) * 0.05, 0]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#ffffff' : accentColor}
                emissive={i % 2 === 0 ? primary : secondary}
                emissiveIntensity={0.95}
                roughness={0.15}
                metalness={0.5}
              />
            </mesh>
          );
        })}
      </group>
    </Float>
  );
}

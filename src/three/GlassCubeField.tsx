import { useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Edges, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { ReactionType } from '@/types';

interface CubeSpec {
  id: string;
  position: [number, number, number];
  size: number;
  radius: number;
  rotation: [number, number, number];
  speed: [number, number, number];
  floatAmp: number;
  floatFreq: number;
  phase: number;
  tint: 'ice' | 'lavender' | 'royal' | 'white';
  edgeColor: string;
  edgeOpacity: number;
  hasInnerCore?: boolean;
  desktopOnly?: boolean;
}

const CUBE_SPECS: readonly CubeSpec[] = [
  // Primary hero glass cube (center-right)
  {
    id: 'hero-main',
    position: [1.55, 0.25, 0.15],
    size: 2.05,
    radius: 0.24,
    rotation: [0.42, 0.62, 0.16],
    speed: [0.06, 0.14, 0.04],
    floatAmp: 0.18,
    floatFreq: 0.72,
    phase: 0.2,
    tint: 'ice',
    edgeColor: '#e9f0ff',
    edgeOpacity: 0.52,
    hasInnerCore: true,
  },
  // Secondary midground cubes framing the hero cube
  {
    id: 'mid-upper-right',
    position: [3.35, 1.55, -0.75],
    size: 1.05,
    radius: 0.14,
    rotation: [0.7, 0.3, -0.25],
    speed: [-0.08, 0.16, 0.05],
    floatAmp: 0.22,
    floatFreq: 0.85,
    phase: 1.4,
    tint: 'lavender',
    edgeColor: '#dcd5ff',
    edgeOpacity: 0.45,
    hasInnerCore: true,
  },
  {
    id: 'mid-lower-center',
    position: [0.05, -1.2, -0.45],
    size: 0.92,
    radius: 0.13,
    rotation: [0.2, 0.85, 0.38],
    speed: [0.09, -0.13, 0.06],
    floatAmp: 0.16,
    floatFreq: 0.92,
    phase: 2.3,
    tint: 'royal',
    edgeColor: '#c9d6ff',
    edgeOpacity: 0.42,
  },
  {
    id: 'mid-upper-center',
    position: [0.35, 2.05, -1.6],
    size: 0.72,
    radius: 0.11,
    rotation: [-0.35, 0.5, 0.22],
    speed: [0.07, 0.11, -0.05],
    floatAmp: 0.14,
    floatFreq: 0.68,
    phase: 3.1,
    tint: 'white',
    edgeColor: '#ffffff',
    edgeOpacity: 0.38,
  },
  {
    id: 'mid-right-front',
    position: [3.65, -0.72, 0.55],
    size: 0.76,
    radius: 0.12,
    rotation: [0.55, -0.42, 0.18],
    speed: [-0.1, 0.12, -0.04],
    floatAmp: 0.2,
    floatFreq: 0.78,
    phase: 4.0,
    tint: 'ice',
    edgeColor: '#dde8ff',
    edgeOpacity: 0.46,
    desktopOnly: true,
  },
  {
    id: 'mid-far-right',
    position: [4.65, 0.48, -1.9],
    size: 0.62,
    radius: 0.09,
    rotation: [0.25, 0.6, -0.4],
    speed: [0.05, -0.09, 0.06],
    floatAmp: 0.15,
    floatFreq: 0.6,
    phase: 5.1,
    tint: 'lavender',
    edgeColor: '#d4ccff',
    edgeOpacity: 0.35,
    desktopOnly: true,
  },
  // Distant depth cubes (subtle scale & parallax)
  {
    id: 'bg-1',
    position: [-1.45, 2.15, -3.4],
    size: 0.58,
    radius: 0.09,
    rotation: [0.4, 0.2, 0.5],
    speed: [0.04, 0.07, 0.02],
    floatAmp: 0.12,
    floatFreq: 0.5,
    phase: 0.9,
    tint: 'white',
    edgeColor: '#dbe5ff',
    edgeOpacity: 0.26,
    desktopOnly: true,
  },
  {
    id: 'bg-2',
    position: [2.2, -2.15, -2.85],
    size: 0.68,
    radius: 0.1,
    rotation: [-0.25, 0.75, 0.15],
    speed: [-0.05, 0.08, -0.03],
    floatAmp: 0.13,
    floatFreq: 0.58,
    phase: 2.8,
    tint: 'lavender',
    edgeColor: '#cbc4ff',
    edgeOpacity: 0.28,
    desktopOnly: true,
  },
  {
    id: 'bg-3',
    position: [-3.2, -1.15, -4.2],
    size: 0.54,
    radius: 0.08,
    rotation: [0.6, -0.3, 0.25],
    speed: [0.03, -0.06, 0.04],
    floatAmp: 0.1,
    floatFreq: 0.45,
    phase: 3.7,
    tint: 'ice',
    edgeColor: '#c9d7ff',
    edgeOpacity: 0.22,
    desktopOnly: true,
  },
  {
    id: 'bg-4',
    position: [1.1, 0.85, -3.8],
    size: 0.46,
    radius: 0.07,
    rotation: [0.15, 0.4, -0.35],
    speed: [0.05, 0.09, 0.03],
    floatAmp: 0.11,
    floatFreq: 0.54,
    phase: 1.9,
    tint: 'royal',
    edgeColor: '#b9c9ff',
    edgeOpacity: 0.24,
    desktopOnly: true,
  },
];

interface SingleGlassCubeProps {
  spec: CubeSpec;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  isMobile: boolean;
  reducedMotion: boolean;
  mouseRef: MutableRefObject<{ x: number; y: number }>;
  reaction: ReactionType;
}

function SingleGlassCube({
  spec,
  primaryColor,
  secondaryColor,
  accentColor,
  isMobile,
  reducedMotion,
  mouseRef,
  reaction,
}: SingleGlassCubeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const baseColor = useMemo(() => {
    if (spec.tint === 'lavender') return new THREE.Color(secondaryColor).lerp(new THREE.Color('#ece8ff'), 0.48);
    if (spec.tint === 'royal') return new THREE.Color(primaryColor).lerp(new THREE.Color('#d2dcff'), 0.36);
    if (spec.tint === 'white') return new THREE.Color('#eef2ff');
    return new THREE.Color(accentColor).lerp(new THREE.Color('#ffffff'), 0.52);
  }, [spec.tint, primaryColor, secondaryColor, accentColor]);

  const targetColor = useMemo(() => {
    if (reaction === 'correct' || reaction === 'celebrate') return new THREE.Color('#9ff0d6');
    if (reaction === 'wrong') return new THREE.Color('#ffb8c6');
    return baseColor;
  }, [reaction, baseColor]);

  // Subtle depth-based parallax multiplier (closer cubes shift slightly more)
  const depthFactor = useMemo(() => {
    return THREE.MathUtils.clamp((spec.position[2] + 5) / 6.5, 0.2, 1.0);
  }, [spec.position]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const t = state.clock.elapsedTime;
    const floatY = reducedMotion
      ? 0
      : Math.sin(t * spec.floatFreq + spec.phase) * spec.floatAmp;
    const floatX = reducedMotion
      ? 0
      : Math.cos(t * spec.floatFreq * 0.65 + spec.phase) * spec.floatAmp * 0.38;

    const targetX = spec.position[0] + floatX + mouseRef.current.x * 0.28 * depthFactor;
    const targetY = spec.position[1] + floatY - mouseRef.current.y * 0.2 * depthFactor;

    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, Math.min(1, delta * 3.2));
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, Math.min(1, delta * 3.2));

    if (!reducedMotion) {
      group.rotation.x += delta * spec.speed[0];
      group.rotation.y += delta * spec.speed[1];
      group.rotation.z += delta * spec.speed[2];
    }

    if (matRef.current) {
      matRef.current.color.lerp(targetColor, Math.min(1, delta * 3.5));
    }
  });

  const useTransmission = !isMobile && spec.size >= 0.85;

  return (
    <group
      ref={groupRef}
      position={spec.position}
      rotation={spec.rotation}
    >
      <RoundedBox
        args={[spec.size, spec.size, spec.size]}
        radius={spec.radius}
        smoothness={isMobile ? 2 : 4}
        bevelSegments={isMobile ? 2 : 4}
      >
        <meshPhysicalMaterial
          ref={matRef}
          color={baseColor}
          roughness={useTransmission ? 0.08 : 0.14}
          metalness={0.05}
          transmission={useTransmission ? 0.72 : 0}
          thickness={useTransmission ? spec.size * 0.65 : 0}
          ior={1.48}
          transparent
          opacity={useTransmission ? 0.92 : spec.size >= 0.85 ? 0.42 : 0.28}
          clearcoat={1}
          clearcoatRoughness={0.06}
          reflectivity={0.9}
          envMapIntensity={1.25}
          attenuationColor={new THREE.Color(secondaryColor)}
          attenuationDistance={3.2}
        />
        <Edges
          threshold={22}
          color={spec.edgeColor}
          transparent
          opacity={spec.edgeOpacity}
        />
      </RoundedBox>

      {/* Frosted refractive inner cube for authentic Vision Pro glass depth */}
      {spec.hasInnerCore && (
        <RoundedBox
          args={[spec.size * 0.46, spec.size * 0.46, spec.size * 0.46]}
          radius={spec.radius * 0.45}
          smoothness={2}
          rotation={[0.45, 0.45, 0.15]}
        >
          <meshStandardMaterial
            color="#ffffff"
            emissive={spec.tint === 'lavender' ? secondaryColor : primaryColor}
            emissiveIntensity={0.42}
            roughness={0.22}
            metalness={0.18}
            transparent
            opacity={0.46}
          />
        </RoundedBox>
      )}
    </group>
  );
}

interface GlassCubeFieldProps {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  reaction: ReactionType;
  reducedMotion: boolean;
  isMobile: boolean;
  mouseRef: MutableRefObject<{ x: number; y: number }>;
  scale?: number;
}

export function GlassCubeField({
  primaryColor,
  secondaryColor,
  accentColor,
  reaction,
  reducedMotion,
  isMobile,
  mouseRef,
  scale = 1,
}: GlassCubeFieldProps) {
  const clusterRef = useRef<THREE.Group>(null);
  const moteGroupRef = useRef<THREE.Group>(null);

  const visibleCubes = useMemo(
    () => (isMobile ? CUBE_SPECS.filter((c) => !c.desktopOnly) : CUBE_SPECS),
    [isMobile],
  );

  // Tiny geometric accent motes scattered through the Mindverse
  const motes = useMemo(() => {
    const count = isMobile ? 6 : 14;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + 0.3;
      const dist = 1.6 + ((i * 37) % 10) * 0.38;
      return {
        key: i,
        pos: [
          1.45 + Math.cos(angle) * dist,
          Math.sin(angle * 1.7) * 2.2,
          -0.6 - ((i * 23) % 10) * 0.35,
        ] as [number, number, number],
        size: 0.055 + (i % 3) * 0.025,
      };
    });
  }, [isMobile]);

  useFrame((state, delta) => {
    if (moteGroupRef.current && !reducedMotion) {
      moteGroupRef.current.rotation.y += delta * 0.035;
      moteGroupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.1;
    }
    if (clusterRef.current && !reducedMotion) {
      const targetRotY = mouseRef.current.x * 0.08;
      const targetRotX = mouseRef.current.y * 0.05;
      clusterRef.current.rotation.y = THREE.MathUtils.lerp(
        clusterRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 2.2),
      );
      clusterRef.current.rotation.x = THREE.MathUtils.lerp(
        clusterRef.current.rotation.x,
        targetRotX,
        Math.min(1, delta * 2.2),
      );
    }
  });

  // Shift cluster slightly center on mobile, center-right on desktop so left text breathes
  const groupOffset: [number, number, number] = isMobile ? [-0.95, 0.4, -1.35] : [0.05, 0, -0.2];

  return (
    <group ref={clusterRef} position={groupOffset} scale={scale}>
      {visibleCubes.map((spec) => (
        <SingleGlassCube
          key={spec.id}
          spec={spec}
          primaryColor={primaryColor}
          secondaryColor={secondaryColor}
          accentColor={accentColor}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          mouseRef={mouseRef}
          reaction={reaction}
        />
      ))}

      {/* Subtle floating glass octahedron motes */}
      <group ref={moteGroupRef}>
        {motes.map((m) => (
          <mesh key={m.key} position={m.pos} rotation={[m.key * 0.7, m.key * 0.4, 0]}>
            <octahedronGeometry args={[m.size, 0]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive={m.key % 2 === 0 ? accentColor : secondaryColor}
              emissiveIntensity={0.6}
              roughness={0.18}
              metalness={0.25}
              transparent
              opacity={0.78}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

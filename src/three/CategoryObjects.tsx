import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Edges, Float, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { CategoryId } from '@/types';

interface CategorySculptureProps {
  category: CategoryId;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  reducedMotion: boolean;
  scale?: number;
}

function GlassHeartSculpture({
  primaryColor,
  secondaryColor,
  accentColor,
}: {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}) {
  const heartGeom = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.42);
    s.bezierCurveTo(0, 0.85, -0.68, 0.9, -0.68, 0.34);
    s.bezierCurveTo(-0.68, -0.18, -0.18, -0.52, 0, -0.82);
    s.bezierCurveTo(0.18, -0.52, 0.68, -0.18, 0.68, 0.34);
    s.bezierCurveTo(0.68, 0.9, 0, 0.85, 0, 0.42);
    const geom = new THREE.ExtrudeGeometry(s, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 5,
      curveSegments: 24,
    });
    geom.center();
    return geom;
  }, []);

  return (
    <group scale={1.15}>
      <mesh geometry={heartGeom}>
        <meshPhysicalMaterial
          color={primaryColor}
          emissive={secondaryColor}
          emissiveIntensity={0.28}
          roughness={0.12}
          metalness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.06}
          transparent
          opacity={0.9}
        />
      </mesh>
      <mesh position={[1.1, 0.65, 0.25]} rotation={[0.4, 0.5, 0.2]}>
        <RoundedBox args={[0.38, 0.38, 0.38]} radius={0.08} smoothness={3}>
          <meshPhysicalMaterial
            color={accentColor}
            roughness={0.12}
            metalness={0.05}
            transparent
            opacity={0.55}
            clearcoat={1}
          />
          <Edges threshold={22} color="#ffffff" transparent opacity={0.45} />
        </RoundedBox>
      </mesh>
      <mesh position={[-1.08, -0.55, -0.15]} rotation={[0.2, 0.8, 0.4]}>
        <RoundedBox args={[0.28, 0.28, 0.28]} radius={0.06} smoothness={3}>
          <meshPhysicalMaterial
            color="#f5e9ff"
            roughness={0.12}
            transparent
            opacity={0.52}
            clearcoat={1}
          />
          <Edges threshold={22} color="#ffffff" transparent opacity={0.4} />
        </RoundedBox>
      </mesh>
    </group>
  );
}

function GlassMicrochipSculpture({
  primaryColor,
  secondaryColor,
  accentColor,
}: {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}) {
  const pinOffsets = [-0.52, -0.26, 0, 0.26, 0.52];

  return (
    <group rotation={[0.38, 0.52, 0.08]} scale={1.08}>
      {/* Outer translucent glass chip body */}
      <RoundedBox args={[1.65, 1.65, 0.34]} radius={0.18} smoothness={4}>
        <meshPhysicalMaterial
          color={accentColor}
          emissive={primaryColor}
          emissiveIntensity={0.2}
          roughness={0.1}
          metalness={0.12}
          clearcoat={1}
          transparent
          opacity={0.56}
        />
        <Edges threshold={22} color="#eef3ff" transparent opacity={0.62} />
      </RoundedBox>

      {/* Silicon / sapphire inner die */}
      <RoundedBox args={[0.78, 0.78, 0.42]} radius={0.1} smoothness={3}>
        <meshPhysicalMaterial
          color={primaryColor}
          emissive={secondaryColor}
          emissiveIntensity={0.45}
          roughness={0.15}
          metalness={0.6}
          clearcoat={1}
        />
        <Edges threshold={22} color="#ffffff" transparent opacity={0.55} />
      </RoundedBox>

      {/* Metallic pin leads along 4 sides */}
      {pinOffsets.map((offset) => (
        <group key={offset}>
          <mesh position={[offset, 0.96, 0]}>
            <boxGeometry args={[0.09, 0.24, 0.1]} />
            <meshStandardMaterial color="#dce6ff" metalness={0.85} roughness={0.18} />
          </mesh>
          <mesh position={[offset, -0.96, 0]}>
            <boxGeometry args={[0.09, 0.24, 0.1]} />
            <meshStandardMaterial color="#dce6ff" metalness={0.85} roughness={0.18} />
          </mesh>
          <mesh position={[0.96, offset, 0]}>
            <boxGeometry args={[0.24, 0.09, 0.1]} />
            <meshStandardMaterial color="#dce6ff" metalness={0.85} roughness={0.18} />
          </mesh>
          <mesh position={[-0.96, offset, 0]}>
            <boxGeometry args={[0.24, 0.09, 0.1]} />
            <meshStandardMaterial color="#dce6ff" metalness={0.85} roughness={0.18} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GlassLogicalSculpture({
  primaryColor,
  secondaryColor,
  accentColor,
}: {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}) {
  return (
    <group scale={1.05}>
      {/* Outer beveled rounded glass cube housing */}
      <RoundedBox args={[1.68, 1.68, 1.68]} radius={0.2} smoothness={4} rotation={[0.35, 0.55, 0]}>
        <meshPhysicalMaterial
          color={accentColor}
          roughness={0.09}
          metalness={0.05}
          clearcoat={1}
          transparent
          opacity={0.34}
        />
        <Edges threshold={22} color="#eef1ff" transparent opacity={0.58} />
      </RoundedBox>

      {/* Suspended mathematical octahedron core */}
      <mesh>
        <octahedronGeometry args={[0.78, 0]} />
        <meshPhysicalMaterial
          color={primaryColor}
          emissive={secondaryColor}
          emissiveIntensity={0.36}
          roughness={0.14}
          metalness={0.32}
          clearcoat={1}
          transparent
          opacity={0.94}
        />
        <Edges threshold={10} color="#ffffff" transparent opacity={0.5} />
      </mesh>

      {/* Precision crystalline orbit ring */}
      <mesh rotation={[Math.PI / 3, 0.25, 0]}>
        <torusGeometry args={[1.42, 0.024, 12, 72]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={accentColor}
          emissiveIntensity={0.55}
          roughness={0.16}
          metalness={0.5}
        />
      </mesh>
    </group>
  );
}

export function CategorySculpture({
  category,
  primaryColor,
  secondaryColor,
  accentColor,
  reducedMotion,
  scale = 1,
}: CategorySculptureProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group || reducedMotion) return;
    group.rotation.y += delta * 0.28;
    group.rotation.x = Math.sin(state.clock.elapsedTime * 0.42) * 0.14;
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.5}
      rotationIntensity={reducedMotion ? 0 : 0.2}
      floatIntensity={reducedMotion ? 0 : 0.3}
    >
      <group ref={groupRef} scale={scale}>
        {category === 'relational' && (
          <GlassHeartSculpture
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
            accentColor={accentColor}
          />
        )}

        {category === 'technical' && (
          <GlassMicrochipSculpture
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
            accentColor={accentColor}
          />
        )}

        {category === 'mathematical' && (
          <GlassLogicalSculpture
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
            accentColor={accentColor}
          />
        )}
      </group>
    </Float>
  );
}

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import type { CategoryId, ReactionType, ThemeMode } from '@/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GlassCubeField } from '@/three/GlassCubeField';
import { ParticleField } from '@/three/ParticleField';
import { CategorySculpture } from '@/three/CategoryObjects';

interface SceneErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Gracefully fall back to layered Mindverse gradient if WebGL fails
  }

  render(): React.ReactNode {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface MoodPalette {
  primary: string;
  secondary: string;
  accent: string;
  fogColor: string;
  bgGradient: string;
}

function getMoodPalette(category: CategoryId | null, theme: ThemeMode): MoodPalette {
  if (category === 'relational') {
    return {
      primary: '#cf80b6',
      secondary: '#7869e8',
      accent: '#e8c4df',
      fogColor: theme === 'dark' ? '#1c1836' : '#6559c7',
      bgGradient:
        theme === 'dark'
          ? 'linear-gradient(140deg, #17182c 0%, #2a1f4b 52%, #24193a 100%)'
          : 'linear-gradient(135deg, #4357c7 0%, #7869e8 48%, #a674b8 100%)',
    };
  }
  if (category === 'technical') {
    return {
      primary: '#4357c7',
      secondary: '#7869e8',
      accent: '#b9c9ff',
      fogColor: theme === 'dark' ? '#151936' : '#4a5bd1',
      bgGradient:
        theme === 'dark'
          ? 'linear-gradient(140deg, #111428 0%, #1d2659 52%, #17182c 100%)'
          : 'linear-gradient(135deg, #2d3e9e 0%, #4357c7 46%, #7869e8 100%)',
    };
  }
  if (category === 'mathematical') {
    return {
      primary: '#5d5fe0',
      secondary: '#7869e8',
      accent: '#c7d3ff',
      fogColor: theme === 'dark' ? '#171738' : '#575cd4',
      bgGradient:
        theme === 'dark'
          ? 'linear-gradient(140deg, #13152e 0%, #25235c 50%, #17182c 100%)'
          : 'linear-gradient(135deg, #3c4cc0 0%, #6360e0 50%, #7869e8 100%)',
    };
  }
  return {
    primary: '#4357c7',
    secondary: '#7869e8',
    accent: '#b9c9ff',
    fogColor: theme === 'dark' ? '#17182c' : '#5a63d6',
    bgGradient:
      theme === 'dark'
        ? 'linear-gradient(140deg, #111226 0%, #1d2148 48%, #262259 100%)'
        : 'linear-gradient(135deg, #2e3a8c 0%, #4357c7 42%, #7869e8 88%, #8d82f0 100%)',
  };
}

function CameraParallax({
  mouseRef,
  scrollRef,
  reducedMotion,
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  useFrame((state, delta) => {
    if (reducedMotion) return;
    const targetX = mouseRef.current.x * 0.42;
    const targetY = -mouseRef.current.y * 0.28 - scrollRef.current * 0.35;
    state.camera.position.x += (targetX - state.camera.position.x) * Math.min(1, delta * 2.2);
    state.camera.position.y += (targetY - state.camera.position.y) * Math.min(1, delta * 2.2);
    state.camera.lookAt(0.3, 0, 0);
  });
  return null;
}

interface SceneCanvasProps {
  activeCategory: CategoryId | null;
  reaction: ReactionType;
  theme: ThemeMode;
  variant?: 'hero' | 'ambient' | 'celebrate';
  className?: string;
}

export function SceneCanvas({
  activeCategory,
  reaction,
  theme,
  variant = 'hero',
  className = '',
}: SceneCanvasProps) {
  const reducedMotion = useReducedMotion();
  const mouseRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const handleScroll = () => {
      const maxScroll = Math.max(1, document.body.scrollHeight - window.innerHeight);
      scrollRef.current = window.scrollY / maxScroll;
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const mood = useMemo(() => getMoodPalette(activeCategory, theme), [activeCategory, theme]);
  const particleCount = isMobile ? 65 : 150;
  const effectiveReaction: ReactionType = variant === 'celebrate' ? 'celebrate' : reaction;

  const fallbackUI = (
    <div
      className="h-full w-full aurora-streaks opacity-95"
      style={{ background: mood.bgGradient }}
      aria-hidden="true"
    />
  );

  return (
    <div
      className={`pointer-events-none relative overflow-hidden ${className}`}
      style={{ background: mood.bgGradient }}
      aria-hidden="true"
    >
      {/* Slowly shifting ambient Mindverse light fields */}
      <div
        className="absolute -left-24 -top-24 h-80 w-80 rounded-full blur-[110px] opacity-45 animate-ambient-shift"
        style={{ background: mood.secondary }}
      />
      <div
        className="absolute right-[8%] top-[10%] h-96 w-96 rounded-full blur-[120px] opacity-40 animate-blob-slow"
        style={{ background: mood.accent }}
      />
      <div
        className="absolute -bottom-24 left-[35%] h-72 w-72 rounded-full blur-[110px] opacity-35 animate-blob"
        style={{ background: mood.primary }}
      />

      <SceneErrorBoundary fallback={fallbackUI}>
        <Canvas
          dpr={isMobile ? [1, 1.3] : [1, 1.6]}
          camera={{ position: [0.3, 0.15, variant === 'ambient' ? 7.2 : 6.6], fov: 42 }}
          gl={{ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' }}
        >
          <fog attach="fog" args={[mood.fogColor, 7.5, 16.5]} />
          <ambientLight intensity={0.62} />
          <directionalLight position={[6, 8, 7]} intensity={1.3} color="#ffffff" />
          <directionalLight position={[-6, 2, -4]} intensity={0.55} color="#b9c9ff" />
          <pointLight position={[3, 2, 4]} intensity={1.0} color={mood.accent} />
          <pointLight position={[-4, -3, 3]} intensity={0.75} color={mood.secondary} />

          <Suspense fallback={null}>
            <CameraParallax
              mouseRef={mouseRef}
              scrollRef={scrollRef}
              reducedMotion={reducedMotion}
            />

            {activeCategory && variant === 'ambient' ? (
              <group position={[0, 0.25, 0]}>
                <CategorySculpture
                  category={activeCategory}
                  primaryColor={mood.primary}
                  secondaryColor={mood.secondary}
                  accentColor={mood.accent}
                  reducedMotion={reducedMotion}
                  scale={0.95}
                />
              </group>
            ) : (
              <GlassCubeField
                primaryColor={mood.primary}
                secondaryColor={mood.secondary}
                accentColor={mood.accent}
                reaction={effectiveReaction}
                reducedMotion={reducedMotion}
                isMobile={isMobile}
                mouseRef={mouseRef}
                scale={variant === 'celebrate' ? 1.04 : 1}
              />
            )}

            <ParticleField
              color={mood.accent}
              accentColor={mood.secondary}
              count={particleCount}
              reaction={effectiveReaction}
              reducedMotion={reducedMotion}
            />

            <Environment preset="studio" />

            {!isMobile && !reducedMotion && (
              <EffectComposer multisampling={0}>
                <Bloom
                  mipmapBlur
                  luminanceThreshold={0.86}
                  intensity={effectiveReaction === 'celebrate' ? 0.36 : 0.18}
                />
              </EffectComposer>
            )}
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}

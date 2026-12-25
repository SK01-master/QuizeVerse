import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import type { CategoryMeta } from '@/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { CategorySculpture } from '@/three/CategoryObjects';

interface CategoryMiniCanvasProps {
  category: CategoryMeta;
}

export function CategoryMiniCanvas({ category }: CategoryMiniCanvasProps) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative h-36 w-full overflow-hidden rounded-2xl">
      <div
        className="absolute inset-0 opacity-95"
        style={{
          background:
            category.id === 'relational'
              ? 'linear-gradient(135deg, #4f46a8, #b06aa0)'
              : category.id === 'technical'
                ? 'linear-gradient(135deg, #2d3e9e, #4357c7 55%, #7869e8)'
                : 'linear-gradient(135deg, #3c4cc0, #665ee0 55%, #7869e8)',
        }}
      />
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl opacity-60"
        style={{ background: category.moodColors.accent }}
      />
      <Canvas
        dpr={[1, 1.4]}
        camera={{ position: [0, 0, 4.4], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 5, 5]} intensity={1.3} color="#ffffff" />
        <pointLight position={[-4, -2, 3]} intensity={0.9} color={category.moodColors.accent} />
        <Suspense fallback={null}>
          <CategorySculpture
            category={category.id}
            primaryColor={category.moodColors.primary}
            secondaryColor={category.moodColors.secondary}
            accentColor={category.moodColors.accent}
            reducedMotion={reducedMotion}
            scale={0.96}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

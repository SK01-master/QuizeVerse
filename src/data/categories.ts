import type { CategoryId, CategoryMeta } from '@/types';

export const CATEGORIES: readonly CategoryMeta[] = [
  {
    id: 'relational',
    name: 'Relational',
    shortLabel: 'Human Dynamics',
    tagline: 'Empathy, trust & clarity',
    description:
      'Situation-based scenarios on communication, emotional intelligence, boundaries, family, friendship, and teamwork.',
    questionCount: 10,
    accentHex: '#E46FA4',
    secondaryHex: '#A855F7',
    gradientClass: 'from-fuchsia-500 via-pink-500 to-indigo-500',
    moodColors: {
      primary: '#f472b6',
      secondary: '#a855f7',
      accent: '#ffc1a6',
      bgTop: '#9c6bf5',
      bgBottom: '#d86ea4',
    },
    topics: ['Communication', 'Empathy', 'Conflict Resolution', 'Boundaries'],
  },
  {
    id: 'technical',
    name: 'Technical',
    shortLabel: 'Systems & AI',
    tagline: 'CS, electronics & robotics',
    description:
      'A balanced mix of easy, medium, and hard questions spanning algorithms, OS, networking, AI/ML, IoT, and circuits.',
    questionCount: 10,
    accentHex: '#4882FF',
    secondaryHex: '#22D3EE',
    gradientClass: 'from-blue-500 via-indigo-500 to-cyan-400',
    moodColors: {
      primary: '#4882ff',
      secondary: '#22d3ee',
      accent: '#93c5fd',
      bgTop: '#4882ff',
      bgBottom: '#3342c8',
    },
    topics: ['Algorithms', 'AI / ML', 'Electronics', 'Robotics & IoT'],
  },
  {
    id: 'mathematical',
    name: 'Mathematical',
    shortLabel: 'Pure & Applied',
    tagline: 'Calculus, geometry & ratios',
    description:
      'Sharp quantitative challenges with crisp KaTeX notation covering ratios, derivatives, integrals, angles, and circles.',
    questionCount: 10,
    accentHex: '#6366F1',
    secondaryHex: '#2DD4BF',
    gradientClass: 'from-indigo-500 via-blue-600 to-teal-400',
    moodColors: {
      primary: '#6366f1',
      secondary: '#2dd4bf',
      accent: '#a5b4fc',
      bgTop: '#5b67f7',
      bgBottom: '#3441b8',
    },
    topics: ['Arithmetic', 'Calculus', 'Geometry', 'Optimization'],
  },
] as const;

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = {
  relational: CATEGORIES[0] as CategoryMeta,
  technical: CATEGORIES[1] as CategoryMeta,
  mathematical: CATEGORIES[2] as CategoryMeta,
};

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  return CATEGORY_MAP[id];
}

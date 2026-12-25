import type { CategoryId } from '@/types';

export interface MindverseCategoryDisplay {
  title: string;
  shortDesc: string;
  accentGlow: string;
  borderGlow: string;
  iconBg: string;
}

/**
 * UI presentation metadata for the Mindverse redesign.
 * Keeps underlying database category IDs (`relational`, `technical`, `mathematical`) unchanged.
 */
export const MINDVERSE_CATEGORY_DISPLAY: Record<CategoryId, MindverseCategoryDisplay> = {
  relational: {
    title: 'Human Intelligence',
    shortDesc: 'Empathy, psychology & communication',
    accentGlow: 'radial-gradient(240px circle at 50% 0%, rgba(213, 132, 184, 0.34), transparent 72%)',
    borderGlow: 'hover:border-[#e6b3d6]/60',
    iconBg: 'linear-gradient(140deg, rgba(236, 186, 222, 0.42), rgba(120, 105, 232, 0.28))',
  },
  technical: {
    title: 'Tech Intelligence',
    shortDesc: 'Programming, electronics & robotics',
    accentGlow: 'radial-gradient(240px circle at 50% 0%, rgba(185, 201, 255, 0.36), transparent 72%)',
    borderGlow: 'hover:border-[#b9c9ff]/65',
    iconBg: 'linear-gradient(140deg, rgba(185, 201, 255, 0.45), rgba(67, 87, 199, 0.32))',
  },
  mathematical: {
    title: 'Logical Intelligence',
    shortDesc: 'Mathematics, geometry & reasoning',
    accentGlow: 'radial-gradient(240px circle at 50% 0%, rgba(154, 141, 255, 0.36), transparent 72%)',
    borderGlow: 'hover:border-[#c8c0ff]/65',
    iconBg: 'linear-gradient(140deg, rgba(204, 196, 255, 0.44), rgba(120, 105, 232, 0.34))',
  },
};

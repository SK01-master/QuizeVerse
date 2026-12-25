import type { ReactNode } from 'react';
import { BottomNav } from '@/components/BottomNav';
import { LiquidFilterDefs } from '@/components/LiquidFilterDefs';
import { FeedbackModal } from '@/components/FeedbackModal';
import { AuthModal } from '@/components/AuthModal';

interface LayoutShellProps {
  children: ReactNode;
}

export function LayoutShell({ children }: LayoutShellProps) {
  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col overflow-x-clip bg-[#090a14]">
      <LiquidFilterDefs />

      <main className="relative flex w-full flex-1 flex-col">
        {children}
      </main>

      <BottomNav />

      {/* Liquid-glass Feedback Modal (auto-opens after quiz completion or via nav) */}
      <FeedbackModal />

      {/* Liquid-glass Auth / Account Modal */}
      <AuthModal />
    </div>
  );
}

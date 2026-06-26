'use client';

import { TopBar } from "@/components/layout/TopBar";
import { BottomNav } from "@/components/layout/BottomNav";
import { AnimatedBg } from "@/components/ui/AnimatedBg";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div id="tv-wrap" className="w-screen h-screen bg-bg-deep flex flex-col overflow-hidden relative">
      <AnimatedBg />
      <TopBar />
      <main className="flex-1 overflow-hidden relative z-[5]">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}

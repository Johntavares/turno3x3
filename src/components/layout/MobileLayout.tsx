import React from 'react';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import type { TabType } from './BottomNav';

interface MobileLayoutProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  children: React.ReactNode;
}

export const MobileLayout: React.FC<MobileLayoutProps> = ({ activeTab, onTabChange, children }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100 font-sans antialiased selection:bg-blue-600 selection:text-white">
      <div className="mx-auto flex min-h-screen max-w-md flex-col pb-24 border-x border-slate-200/60 dark:border-zinc-800/60 bg-white dark:bg-zinc-950 shadow-sm">
        <Header activeTab={activeTab} />
        <main className="flex-1 px-4 py-3 space-y-4">{children}</main>
        <BottomNav activeTab={activeTab} onTabChange={onTabChange} />
      </div>
    </div>
  );
};

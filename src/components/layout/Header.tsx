import React, { useState } from 'react';
import { Share2, Check } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { shareApp } from '../../utils/share';
import type { TabType } from './BottomNav';

interface HeaderProps {
  activeTab?: TabType;
}

export const Header: React.FC<HeaderProps> = ({ activeTab = 'home' }) => {
  const { user } = useAuthStore();
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const res = await shareApp();
    if (res.method === 'clipboard' && res.success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isDayShift = user?.team === 'A' || user?.team === 'C';

  // Na página de Perfil: Header minimalista sem a logo do app
  if (activeTab === 'settings') {
    return (
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-100 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md px-4 py-3">
        <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
          Meu Perfil
        </h1>
        <button
          onClick={handleShare}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          title="Compartilhar aplicativo"
          aria-label="Compartilhar"
        >
          {copied ? (
            <Check className="h-4 w-4 text-emerald-500" />
          ) : (
            <Share2 className="h-4 w-4" />
          )}
        </button>
      </header>
    );
  }

  // Na página de Calendário: Header limpo focado na escala
  if (activeTab === 'calendar') {
    return (
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-100 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md px-4 py-2.5">
        <div className="flex items-center gap-2">
          <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
            Calendário
          </h1>
          {user && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/50 dark:border-blue-800/50">
              Turma {user.team}
            </span>
          )}
        </div>
        <button
          onClick={handleShare}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          title="Compartilhar aplicativo"
          aria-label="Compartilhar"
        >
          {copied ? (
            <Check className="h-4 w-4 text-emerald-500" />
          ) : (
            <Share2 className="h-4 w-4" />
          )}
        </button>
      </header>
    );
  }

  // Na Home: Logo Oficial do Turno 3x3 e Status da Turma
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-100 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md px-4 py-2.5">
      <div className="flex items-center gap-2.5">
        <img
          src="/logo.png"
          alt="Turno 3x3"
          className="h-8 w-8 rounded-lg object-contain shrink-0"
        />
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
              Turno 3x3
            </span>
            {user && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/50 dark:border-blue-800/50">
                Turma {user.team}
              </span>
            )}
          </div>
          {user && (
            <p className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium">
              {isDayShift ? 'Turno Diurno (07h às 19h)' : 'Turno Noturno (19h às 07h)'}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={handleShare}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          title="Compartilhar aplicativo"
          aria-label="Compartilhar"
        >
          {copied ? (
            <Check className="h-4 w-4 text-emerald-500" />
          ) : (
            <Share2 className="h-4 w-4" />
          )}
        </button>
      </div>
    </header>
  );
};

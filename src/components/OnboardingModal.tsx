import React, { useState, useEffect } from 'react';
import { ArrowRight, User, Check, Sun, Moon } from 'lucide-react';
import type { TeamType } from '../types';
import { useAuthStore } from '../stores/authStore';
import {
  calculateBaseDateFromStatus,
  formatDateISO,
} from '../services/schedule';
import type { CycleState } from '../services/schedule';

export const OnboardingModal: React.FC = () => {
  const { user, completeOnboarding, isOnboarded } = useAuthStore();

  const todayISO = formatDateISO(new Date());

  const [name, setName] = useState(user?.name || '');
  const [team, setTeam] = useState<TeamType>(user?.team || 'A');
  const [cycleState, setCycleState] = useState<CycleState>('WORK_1');
  const [baseDate, setBaseDate] = useState('2026-07-01');

  useEffect(() => {
    const computedBase = calculateBaseDateFromStatus(todayISO, team, cycleState);
    setBaseDate(computedBase);
  }, [team, cycleState, todayISO]);

  if (isOnboarded) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    completeOnboarding(name.trim(), team, baseDate);
  };

  const teams = [
    { id: 'A', name: 'Turma A', shift: 'Diurno', hours: '07h às 19h', icon: <Sun className="h-4 w-4 text-amber-500" /> },
    { id: 'B', name: 'Turma B', shift: 'Noturno', hours: '19h às 07h', icon: <Moon className="h-4 w-4 text-indigo-400" /> },
    { id: 'C', name: 'Turma C', shift: 'Diurno', hours: '07h às 19h (Contra A)', icon: <Sun className="h-4 w-4 text-amber-500" /> },
    { id: 'D', name: 'Turma D', shift: 'Noturno', hours: '19h às 07h (Contra B)', icon: <Moon className="h-4 w-4 text-indigo-400" /> },
  ];

  const cycleOptions: { id: CycleState; label: string; type: 'work' | 'off' }[] = [
    { id: 'WORK_1', label: '1º Dia de Trabalho', type: 'work' },
    { id: 'WORK_2', label: '2º Dia de Trabalho', type: 'work' },
    { id: 'WORK_3', label: '3º Dia de Trabalho', type: 'work' },
    { id: 'OFF_1', label: '1º Dia de Folga', type: 'off' },
    { id: 'OFF_2', label: '2º Dia de Folga', type: 'off' },
    { id: 'OFF_3', label: '3º Dia de Folga', type: 'off' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-zinc-900 p-5 shadow-xl border border-slate-100 dark:border-zinc-800 max-h-[92vh] overflow-y-auto">
        
        <div className="text-center mb-4">
          <h2 className="text-lg font-black text-slate-900 dark:text-white">
            Configurar Sua Escala
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            Leva menos de 10 segundos
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nome */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-1">
              Como podemos te chamar?
            </label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome ou apelido"
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800/60 py-2.5 pl-9 pr-3 text-sm font-medium text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
              />
            </div>
          </div>

          {/* Seleção de Turma */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-1.5">
              Qual é a sua turma?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {teams.map((item) => {
                const isSelected = team === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTeam(item.id as TeamType)}
                    className={`rounded-xl p-2.5 text-left border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 ring-1 ring-blue-600'
                        : 'border-slate-200/80 dark:border-zinc-800 bg-slate-50/40 dark:bg-zinc-800/40 text-slate-700 dark:text-zinc-300 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">{item.name}</span>
                      {isSelected ? <Check className="h-3.5 w-3.5 text-blue-600" /> : item.icon}
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-tight">
                      {item.shift} • {item.hours}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Calibragem do Ciclo de Hoje */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-1.5">
              O que você está fazendo hoje?
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {cycleOptions.map((opt) => {
                const isSelected = cycleState === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCycleState(opt.id)}
                    className={`rounded-lg py-2 px-2 text-left text-xs border transition-all cursor-pointer ${
                      isSelected
                        ? opt.type === 'work'
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100 font-bold ring-1 ring-emerald-600'
                          : 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 font-bold ring-1 ring-blue-600'
                        : 'border-slate-200/70 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          opt.type === 'work' ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      <span className="truncate text-[11px]">{opt.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Botão de Finalizar */}
          <button
            type="submit"
            className="w-full mt-2 py-3 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Ver Minha Escala</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

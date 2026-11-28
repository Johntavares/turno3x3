import React, { useState, useEffect } from 'react';
import { Mail, Save, Check, LogOut, Sun, Moon } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import type { TeamType } from '../../types';
import { Card } from '../../components/ui/Card';

import {
  calculateBaseDateFromStatus,
  calculateScheduleDay,
  formatDateISO,
  getCycleStateFromDay,
} from '../../services/schedule';
import type { CycleState } from '../../services/schedule';

export const ProfileView: React.FC = () => {
  const { user, updateProfile, logout } = useAuthStore();

  const todayISO = formatDateISO(new Date());

  const [name, setName] = useState(user?.name || '');
  const [team, setTeam] = useState<TeamType>(user?.team || 'A');
  const [baseDate, setBaseDate] = useState(user?.baseDate || '2026-07-01');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const initialDayCalc = calculateScheduleDay(todayISO, team, baseDate);
  const [cycleState, setCycleState] = useState<CycleState>(getCycleStateFromDay(initialDayCalc));

  if (!user) return null;

  useEffect(() => {
    const computedBase = calculateBaseDateFromStatus(todayISO, team, cycleState);
    setBaseDate(computedBase);
  }, [team, cycleState, todayISO]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ name: name.trim(), team, baseDate });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const teams = [
    { id: 'A', name: 'Turma A', shift: 'Diurno', hours: '07h às 19h', icon: <Sun className="h-4 w-4 text-amber-500" /> },
    { id: 'B', name: 'Turma B', shift: 'Noturno', hours: '19h às 07h', icon: <Moon className="h-4 w-4 text-indigo-400" /> },
    { id: 'C', name: 'Turma C', shift: 'Diurno', hours: '07h às 19h (Contra A)', icon: <Sun className="h-4 w-4 text-amber-500" /> },
    { id: 'D', name: 'Turma D', shift: 'Noturno', hours: '19h às 07h (Contra B)', icon: <Moon className="h-4 w-4 text-indigo-400" /> },
  ];

  const cycleOptions: { id: CycleState; label: string; type: 'work' | 'off' }[] = [
    { id: 'WORK_1', label: '1º Trabalho', type: 'work' },
    { id: 'WORK_2', label: '2º Trabalho', type: 'work' },
    { id: 'WORK_3', label: '3º Trabalho', type: 'work' },
    { id: 'OFF_1', label: '1ª Folga', type: 'off' },
    { id: 'OFF_2', label: '2ª Folga', type: 'off' },
    { id: 'OFF_3', label: '3ª Folga', type: 'off' },
  ];

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      
      {/* Topo / Perfil Resumo */}
      <Card className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center shrink-0">
            {user.name ? user.name.substring(0, 2).toUpperCase() : 'OP'}
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
              {user.name}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1 mt-0.5">
              <Mail className="h-3 w-3" /> {user.email}
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          className="p-2 rounded-xl text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          title="Sair da Conta"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </Card>

      {/* Formulário de Configuração */}
      <Card className="p-4">
        <form onSubmit={handleSave} className="space-y-4">
          
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-1">
              Seu Nome
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800/60 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
            />
          </div>

          {/* Seleção de Turma */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-1.5">
              Sua Turma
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
              Calibrar Ciclo (Hoje você está:)
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {cycleOptions.map((opt) => {
                const isSelected = cycleState === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCycleState(opt.id)}
                    className={`rounded-lg py-2 px-1 text-center text-xs border transition-all cursor-pointer ${
                      isSelected
                        ? opt.type === 'work'
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100 font-bold ring-1 ring-emerald-600'
                          : 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 font-bold ring-1 ring-blue-600'
                        : 'border-slate-200/70 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    <span className="block text-[10px] font-bold">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Botão de Salvar */}
          <button
            type="submit"
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {savedSuccess ? (
              <>
                <Check className="h-4 w-4 text-white" /> Escala Atualizada!
              </>
            ) : (
              <>
                <Save className="h-4 w-4" /> Salvar Escala
              </>
            )}
          </button>
        </form>
      </Card>

    </div>
  );
};

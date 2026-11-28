import React, { useState, useEffect } from 'react';
import {
  User,
  Save,
  Check,
  LogOut,
  Sun,
  Moon,
  Share2,
  Bell,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useAppStore } from '../../stores/appStore';
import { useAuthStore } from '../../stores/authStore';
import { Card } from '../../components/ui/Card';
import { AdCard } from '../../components/ui/AdCard';
import { shareApp } from '../../utils/share';
import type { TeamType } from '../../types';
import {
  calculateBaseDateFromStatus,
  calculateScheduleDay,
  formatDateISO,
  getCycleStateFromDay,
} from '../../services/schedule';
import type { CycleState } from '../../services/schedule';

export const SettingsView: React.FC = () => {
  const { notificationsEnabled, setNotificationsEnabled } = useAppStore();
  const { user, updateProfile, logout } = useAuthStore();

  const todayISO = formatDateISO(new Date());

  const [name, setName] = useState(user?.name || '');
  const [team, setTeam] = useState<TeamType>(user?.team || 'A');
  const [baseDate, setBaseDate] = useState(user?.baseDate || '2026-07-01');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const initialDayCalc = calculateScheduleDay(todayISO, team, baseDate);
  const [cycleState, setCycleState] = useState<CycleState>(getCycleStateFromDay(initialDayCalc));

  useEffect(() => {
    const computedBase = calculateBaseDateFromStatus(todayISO, team, cycleState);
    setBaseDate(computedBase);
  }, [team, cycleState, todayISO]);

  const handleSaveScale = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ name: name.trim(), team, baseDate });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleShare = async () => {
    const res = await shareApp();
    if (res.method === 'clipboard' && res.success) {
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const handleToggleNotifications = async () => {
    const nextState = !notificationsEnabled;
    setNotificationsEnabled(nextState);

    if (nextState && 'Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          new Notification('Turno 3x3 🔔', {
            body: 'Notificações ativadas! Você receberá avisos sobre seus plantões, trocas e folgas.',
            icon: '/logo.png',
          });
        }
      } catch (err) {
        console.warn('Erro ao solicitar permissão de notificação:', err);
      }
    }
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

  const isDayShift = user?.team === 'A' || user?.team === 'C';

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      
      {/* 1. HERO DO PERFIL DE APP NATIVO */}
      <div className="rounded-2xl bg-linear-to-b from-blue-50/80 to-transparent dark:from-blue-950/20 dark:to-transparent p-4 border border-slate-100 dark:border-zinc-800/80">
        <div className="flex items-center gap-3.5">
          {/* Avatar com anel suave */}
          <div className="h-14 w-14 rounded-full bg-linear-to-tr from-blue-600 to-indigo-600 text-white font-black text-lg flex items-center justify-center shrink-0 ring-4 ring-blue-500/15 shadow-sm">
            {user?.name ? user.name.substring(0, 2).toUpperCase() : 'OP'}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                {user?.name || 'Operador'}
              </h2>
              <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0" />
            </div>

            <p className="text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
              {user?.email || 'operador@turno3x3.com'}
            </p>

            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white shadow-xs">
                Turma {user?.team}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium">
                {isDayShift ? 'Turno Diurno (07h às 19h)' : 'Turno Noturno (19h às 07h)'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. FORMULÁRIO DE ESCALA E PERFIL */}
      <form onSubmit={handleSaveScale} className="space-y-4">
        
        {/* BLOCO: MEU NOME */}
        <Card className="p-3.5">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-1.5">
            Nome do Operador
          </label>
          <div className="relative">
            <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Digite seu nome"
              className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800/60 pl-9 pr-3 py-2 text-sm font-medium text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
            />
          </div>
        </Card>

        {/* BLOCO: TURMA & ESCALA 3x3 */}
        <Card className="p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Sua Turma de Trabalho
            </span>
            <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold">
              Escala 3x3
            </span>
          </div>

          {/* Cards de Turma */}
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

          {/* Calibrar Ciclo */}
          <div className="pt-2 border-t border-slate-100 dark:border-zinc-800">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-1.5">
              O que você está fazendo hoje?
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
            className="w-full mt-2 py-2.5 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {savedSuccess ? (
              <>
                <Check className="h-4 w-4 text-white" /> Escala e Perfil Salvos!
              </>
            ) : (
              <>
                <Save className="h-4 w-4" /> Salvar Alterações
              </>
            )}
          </button>
        </Card>
      </form>

      {/* 3. LISTA DE AÇÕES ESTILO APP NATIVO */}
      <Card className="p-0 overflow-hidden divide-y divide-slate-100 dark:divide-zinc-800">
        
        {/* Notificações */}
        <div className="flex items-center justify-between p-3.5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Notificações</h4>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400">Lembretes de plantões e trocas</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleNotifications}
            className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
              notificationsEnabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-zinc-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Compartilhar App */}
        <button
          type="button"
          onClick={handleShare}
          className="w-full flex items-center justify-between p-3.5 hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <Share2 className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                {copiedShare ? 'Link Copiado!' : 'Indicar para Colegas'}
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400">Compartilhe o app com sua equipe</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </button>

        {/* Sair da Conta */}
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-between p-3.5 hover:bg-red-50/50 dark:hover:bg-red-950/20 transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400">
              <LogOut className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-red-600 dark:text-red-400">Sair da Conta</h4>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400">Desconectar deste dispositivo</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </button>

      </Card>

      {/* BLOCO DE ANÚNCIO (GOOGLE ADSENSE PWA) */}
      <AdCard adSlot="9928490703" />

      {/* RODAPÉ SUTIL */}
      <div className="text-center text-[10px] text-slate-400 dark:text-zinc-500 py-1">
        Turno 3x3 • PWA v2.4.0
      </div>

    </div>
  );
};

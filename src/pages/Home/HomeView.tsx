import React from 'react';
import { Clock, Sun, Moon, Briefcase, Coffee, Sparkles } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useAppStore } from '../../stores/appStore';
import { calculateScheduleDay, getNextShiftChangeInfo, calculateMonthSchedule, formatDateISO } from '../../services/schedule';
import { Card } from '../../components/ui/Card';
import { AdCard } from '../../components/ui/AdCard';

export const HomeView: React.FC = () => {
  const { user } = useAuthStore();
  const { vacations, allHolidays } = useAppStore();

  if (!user) return null;

  const today = new Date();
  const todayISO = formatDateISO(today);
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const todayCalc = calculateScheduleDay(todayISO, user.team, user.baseDate, vacations, allHolidays);
  const shiftInfo = getNextShiftChangeInfo(todayISO, user.team, user.baseDate, vacations, allHolidays);

  const monthDays = calculateMonthSchedule(currentYear, currentMonth, user.team, user.baseDate, vacations, allHolidays);
  const totalWorkDays = monthDays.filter((d) => d.status === 'WORK').length;
  const totalOffDays = monthDays.filter((d) => d.status === 'OFF').length;
  const workedHolidaysCount = monthDays.filter((d) => d.isHolidayWork).length;

  const formatDisplayDate = (isoStr: string) => {
    if (!isoStr) return '--/--';
    const [, m, d] = isoStr.split('-');
    return `${d}/${m}`;
  };

  const isWork = todayCalc.status === 'WORK';
  const isVacation = todayCalc.status === 'VACATION';

  const dayOfWeek = today.toLocaleDateString('pt-BR', { weekday: 'long' });
  const dayOfMonth = today.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' });
  const nextTargetDate = isWork ? shiftInfo.nextOffDate : shiftInfo.nextWorkDate;

  return (
    <div className="space-y-3.5 animate-in fade-in duration-150">
      
      {/* Saudação e Data */}
      <div className="flex items-center justify-between px-0.5">
        <div>
          <span className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
            {dayOfWeek}
          </span>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white capitalize">
            {dayOfMonth}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
          {todayCalc.shift === 'DAY' ? (
            <>
              <Sun className="h-3.5 w-3.5 text-amber-500" /> Diurno
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-indigo-400" /> Noturno
            </>
          )}
        </span>
      </div>

      {/* CARD PRINCIPAL HERO: STATUS DE HOJE (Compacto e Clean) */}
      <div
        className={`rounded-xl p-3 border transition-all ${
          isWork
            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-950 dark:text-emerald-100 dark:bg-emerald-950/20'
            : isVacation
            ? 'bg-sky-500/10 border-sky-500/25 text-sky-950 dark:text-sky-100 dark:bg-sky-950/20'
            : 'bg-blue-500/10 border-blue-500/25 text-blue-950 dark:text-blue-100 dark:bg-blue-950/20'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                isWork ? 'bg-emerald-500' : isVacation ? 'bg-sky-400' : 'bg-blue-500'
              }`}
            />
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold tracking-tight">
                {isWork ? 'Trabalho' : isVacation ? 'Férias' : 'Folga'}
              </h3>
              <span className="text-[11px] opacity-75 font-medium">
                • {isWork
                  ? todayCalc.shift === 'DAY'
                    ? '07h00 às 19h00'
                    : '19h00 às 07h00'
                  : isVacation
                  ? 'Férias'
                  : 'Descanso'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                isWork
                  ? 'bg-emerald-600 text-white'
                  : isVacation
                  ? 'bg-sky-600 text-white'
                  : 'bg-blue-600 text-white'
              }`}
            >
              {isWork && `${todayCalc.cycleDay}º de 3`}
              {!isWork && !isVacation && `${todayCalc.cycleDay}º de 3`}
              {isVacation && 'Férias'}
            </span>

            <div className="flex items-center gap-1">
              {[1, 2, 3].map((step) => {
                const active = todayCalc.cycleDay >= step;
                return (
                  <span
                    key={step}
                    className={`h-1.5 rounded-full transition-all ${
                      active
                        ? isWork
                          ? 'w-3 bg-emerald-500'
                          : isVacation
                          ? 'w-3 bg-sky-500'
                          : 'w-3 bg-blue-500'
                        : 'w-1.5 bg-slate-300 dark:bg-zinc-700'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* CARD: PRÓXIMA MUDANÇA DE CICLO */}
      <Card className="p-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
                {isWork ? 'Próxima Folga' : 'Próximo Retorno'}
              </span>
              <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                {nextTargetDate
                  ? `Dia ${formatDisplayDate(nextTargetDate)} (${shiftInfo.daysUntilChange} dia${
                      shiftInfo.daysUntilChange > 1 ? 's' : ''
                    })`
                  : 'Calculando...'}
              </p>
            </div>
          </div>
          <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
            Turma {user.team}
          </span>
        </div>
      </Card>

      {/* RESUMO DO MÊS (3 Cards compactos e limpos) */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500 dark:text-zinc-400 mb-1">
            <Briefcase className="h-3 w-3 text-emerald-500" /> Trabalho
          </div>
          <span className="text-lg font-black text-slate-900 dark:text-white">
            {totalWorkDays}
          </span>
          <span className="block text-[10px] text-slate-400 dark:text-zinc-500">dias</span>
        </Card>

        <Card className="p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500 dark:text-zinc-400 mb-1">
            <Coffee className="h-3 w-3 text-blue-500" /> Folgas
          </div>
          <span className="text-lg font-black text-slate-900 dark:text-white">
            {totalOffDays}
          </span>
          <span className="block text-[10px] text-slate-400 dark:text-zinc-500">dias</span>
        </Card>

        <Card className="p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500 dark:text-zinc-400 mb-1">
            <Sparkles className="h-3 w-3 text-amber-500" /> Feriados
          </div>
          <span className="text-lg font-black text-slate-900 dark:text-white">
            {workedHolidaysCount}
          </span>
          <span className="block text-[10px] text-slate-400 dark:text-zinc-500">100%</span>
        </Card>
      </div>

      {/* BLOCO RESPONSIVO DE ANÚNCIO (GOOGLE ADSENSE PWA) */}
      <AdCard adSlot="9928490703" />

    </div>
  );
};

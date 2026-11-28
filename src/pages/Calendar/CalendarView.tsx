import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Palmtree, Sparkles, Sun, Moon, RotateCcw } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useAppStore } from '../../stores/appStore';
import { calculateScheduleDay, formatDateISO } from '../../services/schedule';
import type { CalculatedDay } from '../../types';
import { Card } from '../../components/ui/Card';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { AdCard } from '../../components/ui/AdCard';


export const CalendarView: React.FC = () => {
  const { user } = useAuthStore();
  const { vacations, allHolidays } = useAppStore();

  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDay, setSelectedDay] = useState<CalculatedDay | null>(null);

  if (!user) return null;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleResetToToday = () => {
    setCurrentDate(new Date());
  };

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarCells: (CalculatedDay | null)[] = [];

  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarCells.push(null);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const monthStr = String(month + 1).padStart(2, '0');
    const dayStr = String(d).padStart(2, '0');
    const dateStr = `${year}-${monthStr}-${dayStr}`;

    const calculated = calculateScheduleDay(dateStr, user.team, user.baseDate, vacations, allHolidays);
    calendarCells.push(calculated);
  }

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const todayStr = formatDateISO(new Date());

  const formatFullDate = (isoStr: string) => {
    const [y, m, d] = isoStr.split('-');
    const dt = new Date(Number(y), Number(m) - 1, Number(d));
    return dt.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  };

  return (
    <div className="space-y-3.5 animate-in fade-in duration-150">
      
      {/* SELETOR DE MÊS CLEAN */}
      <Card className="p-3">
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevMonth}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            title="Mês anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="text-center">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white capitalize">
              {monthNames[month]} {year}
            </h2>
            <div className="flex items-center justify-center gap-1.5 mt-0.5">
              <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                Turma {user.team}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-zinc-500">•</span>
              <button
                onClick={handleResetToToday}
                className="text-[10px] font-medium text-slate-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 flex items-center gap-0.5"
              >
                <RotateCcw className="h-2.5 w-2.5" /> Mês Atual
              </button>
            </div>
          </div>

          <button
            onClick={handleNextMonth}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            title="Próximo mês"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </Card>

      {/* LEGENDA SUTIL E MODERNA */}
      <div className="flex items-center justify-between px-1 text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 inline-block" />
          Trabalho
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-zinc-700 inline-block" />
          Folga
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500 inline-block" />
          Feriado
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500 inline-block" />
          Férias
        </span>
      </div>

      {/* GRADE DO CALENDÁRIO */}
      <Card className="p-3">
        {/* Cabeçalho dos dias da semana */}
        <div className="grid grid-cols-7 text-center mb-2">
          {weekDays.map((wd) => (
            <div key={wd} className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 py-1">
              {wd}
            </div>
          ))}
        </div>

        {/* Células dos dias */}
        <div className="grid grid-cols-7 gap-1.5">
          {calendarCells.map((day, idx) => {
            if (!day) {
              return <div key={`empty-${idx}`} className="h-12 rounded-xl" />;
            }

            const isToday = day.date === todayStr;
            const isWork = day.status === 'WORK';
            const isVacation = day.status === 'VACATION';
            const dayNumber = parseInt(day.date.split('-')[2], 10);

            let cellClass = 'bg-slate-50/70 text-slate-600 dark:bg-zinc-900/40 dark:text-zinc-400 border border-slate-100 dark:border-zinc-800/60';
            if (isWork) {
              cellClass = 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/40 font-bold';
            } else if (isVacation) {
              cellClass = 'bg-sky-50 text-sky-900 dark:bg-sky-950/30 dark:text-sky-300 border border-sky-200/50 dark:border-sky-800/40 font-bold';
            }

            return (
              <button
                key={day.date}
                onClick={() => setSelectedDay(day)}
                className={`relative h-12 rounded-xl p-1 flex flex-col justify-between items-center transition-all hover:scale-[1.03] active:scale-95 cursor-pointer ${cellClass} ${
                  isToday ? 'ring-2 ring-blue-600 dark:ring-blue-400 shadow-xs' : ''
                }`}
              >
                {/* Indicador de Feriado */}
                {day.holiday && (
                  <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-amber-500" />
                )}

                <span className="text-xs">{dayNumber}</span>

                {/* Subtag do dia */}
                <span className="text-[9px] font-extrabold uppercase leading-none opacity-80">
                  {isWork ? (
                    day.isHolidayWork ? (
                      <span className="text-amber-600 dark:text-amber-400 font-black">100%</span>
                    ) : (
                      `T${day.cycleDay}`
                    )
                  ) : isVacation ? (
                    'Fér'
                  ) : (
                    `F${day.cycleDay}`
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* BLOCO DE ANÚNCIO (GOOGLE ADSENSE PWA) */}
      <AdCard adSlot="9928490703" />

      {/* BOTTOM SHEET DE DETALHES DO DIA SELECIONADO */}
      <BottomSheet
        isOpen={Boolean(selectedDay)}
        onClose={() => setSelectedDay(null)}
        title={selectedDay ? formatFullDate(selectedDay.date) : ''}
      >
        {selectedDay && (
          <div className="space-y-3.5 py-1">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
              <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium">Status</span>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                  selectedDay.status === 'WORK'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : selectedDay.status === 'VACATION'
                    ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                    : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                }`}
              >
                {selectedDay.status === 'WORK'
                  ? 'Dia de Trabalho'
                  : selectedDay.status === 'VACATION'
                  ? 'Férias Ativas'
                  : 'Dia de Folga'}
              </span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
              <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium">Posição no Ciclo 3x3</span>
              <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                {selectedDay.status === 'WORK'
                  ? `${selectedDay.cycleDay}º dia de trabalho (de 3)`
                  : selectedDay.status === 'OFF'
                  ? `${selectedDay.cycleDay}º dia de folga (de 3)`
                  : 'Período de férias'}
              </span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
              <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium">Turno</span>
              <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1">
                {selectedDay.shift === 'DAY' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-500" /> Diurno (07h às 19h)
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-indigo-400" /> Noturno (19h às 07h)
                  </>
                )}
              </span>
            </div>

            {selectedDay.holiday && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 text-amber-900 dark:text-amber-200 text-xs">
                <div className="font-bold flex items-center gap-1.5 mb-0.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  {selectedDay.holiday.name || 'Feriado Oficial'}
                </div>
                {selectedDay.isHolidayWork ? (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300">
                    ⚡ Plantão em feriado: direito a 100% de adicional ou folga compensatória.
                  </p>
                ) : (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300">
                    Você estará de folga neste feriado.
                  </p>
                )}
              </div>
            )}

            {selectedDay.isVacation && (
              <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/40 text-sky-900 dark:text-sky-200 text-xs flex items-center gap-2">
                <Palmtree className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>Dia de folga remunerada / férias ativas programadas.</span>
              </div>
            )}
          </div>
        )}
      </BottomSheet>

    </div>
  );
};

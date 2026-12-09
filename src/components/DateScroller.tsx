import { useMemo } from 'react';
import { buildScrollerDays, getDateKey } from '../utils/dateHelpers';
import { EntregaFinal } from '../types/academic';

interface DateScrollerProps {
  baseDate: Date;
  selectedDateKey: string | null;
  onSelectDateKey: (key: string | null) => void;
  entregas: EntregaFinal[];
}

export function DateScroller({
  baseDate,
  selectedDateKey,
  onSelectDateKey,
  entregas,
}: DateScrollerProps) {
  const days = useMemo(() => buildScrollerDays(baseDate, 3, 18), [baseDate]);

  const deliveryCountsByDay = useMemo(() => {
    const map = new Map<string, { total: number; pending: number }>();
    entregas.forEach((e) => {
      const key = getDateKey(e.fechaEntregaISO);
      const curr = map.get(key) || { total: 0, pending: 0 };
      curr.total += 1;
      if (e.estado !== 'entregada') curr.pending += 1;
      map.set(key, curr);
    });
    return map;
  }, [entregas]);

  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 -mx-1 px-1">
      <button
        type="button"
        onClick={() => onSelectDateKey(null)}
        className={`min-h-[52px] px-4 rounded-2xl border text-left transition-all shrink-0 cursor-pointer flex flex-col justify-center ${
          selectedDateKey === null
            ? 'bg-[#111814] dark:bg-neutral-100 border-[#111814] dark:border-neutral-100 text-white dark:text-neutral-900'
            : 'bg-white dark:bg-[#161D19] border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-300 dark:hover:border-neutral-700'
        }`}
      >
        <span className="text-[11px] opacity-80 leading-tight whitespace-nowrap">
          Vista
        </span>
        <span className="text-sm font-semibold leading-tight whitespace-nowrap">
          Todas ({entregas.length})
        </span>
      </button>

      {days.map((day) => {
        const counts = deliveryCountsByDay.get(day.key);
        const isSelected = selectedDateKey === day.key;

        return (
          <button
            key={day.key}
            type="button"
            onClick={() => onSelectDateKey(isSelected ? null : day.key)}
            className={`min-w-[56px] min-h-[52px] px-2.5 py-1.5 rounded-2xl border flex flex-col items-center justify-center transition-all shrink-0 cursor-pointer ${
              isSelected
                ? 'bg-[#007A33] dark:bg-[#058F3E] border-[#007A33] dark:border-[#058F3E] text-white'
                : day.isToday
                  ? 'bg-[#EEF4F0] dark:bg-[#007A33]/20 border-[#007A33]/30 dark:border-[#22C55E]/40 text-[#005C26] dark:text-[#4ADE80]'
                  : 'bg-white dark:bg-[#161D19] border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-300 dark:hover:border-neutral-700'
            }`}
          >
            <span className="text-[11px] font-medium leading-none opacity-85">
              {day.isToday ? 'Hoy' : day.dayShort}
            </span>
            <span className="text-base font-bold tabular-nums leading-tight mt-0.5">
              {day.dayNum}
            </span>
            <div className="h-1.5 mt-0.5 flex items-center justify-center">
              {counts && counts.total > 0 && (
                <span
                  className={`text-[10px] font-mono leading-none tabular-nums ${
                    isSelected
                      ? 'text-white'
                      : counts.pending > 0
                        ? 'text-[#007A33] dark:text-[#4ADE80] font-semibold'
                        : 'text-neutral-400 dark:text-neutral-500'
                  }`}
                >
                  {counts.total} ent.
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

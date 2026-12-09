import { useMemo, useState } from 'react';
import { Bell, BellOff, BellRing, Check, Clock, Play } from 'lucide-react';
import { Competencia, EntregaFinal, Recordatorio } from '../types/academic';
import { formatFullDateTime, formatRelativeDeadline } from '../utils/dateHelpers';
import { playReminderTone } from '../utils/audioHelpers';

interface RemindersViewProps {
  recordatorios: Recordatorio[];
  entregas: EntregaFinal[];
  competencias: Competencia[];
  onToggleRecordatorio: (id: string) => void;
  onAcknowledgeRecordatorio: (id: string) => void;
  onSnoozeRecordatorio: (id: string) => void;
  onOpenEntrega: (entregaId: string) => void;
  onTestReminder: (entrega: EntregaFinal, message?: string) => void;
}

export function RemindersView({
  recordatorios,
  entregas,
  competencias,
  onToggleRecordatorio,
  onAcknowledgeRecordatorio,
  onSnoozeRecordatorio,
  onOpenEntrega,
  onTestReminder,
}: RemindersViewProps) {
  const [notifStatus, setNotifStatus] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  const entregaMap = useMemo(
    () => new Map(entregas.map((e) => [e.id, e])),
    [entregas]
  );
  const compMap = useMemo(
    () => new Map(competencias.map((c) => [c.id, c])),
    [competencias]
  );

  const sorted = useMemo(() => {
    return [...recordatorios].sort(
      (a, b) =>
        new Date(a.dispararEnISO).getTime() - new Date(b.dispararEnISO).getTime()
    );
  }, [recordatorios]);

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setNotifStatus(result);
    } catch {
      // Ignore permission rejection
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#007A33] dark:text-[#4ADE80]">
            Seguimiento oportuno de entregas
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
            Recordatorios y alertas
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Administra avisos anticipados, pospón alertas o verifica notificaciones antes de cada fecha límite en Zajuna.
          </p>
        </div>

        {notifStatus !== 'unsupported' && notifStatus !== 'granted' && (
          <button
            type="button"
            onClick={handleRequestNotifications}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-white text-white dark:text-neutral-900 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <BellRing className="w-4 h-4" />
            <span>Activar notificaciones del dispositivo</span>
          </button>
        )}
      </div>

      {sorted.length === 0 ? (
        <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-10 text-center">
          <Bell className="w-10 h-10 mx-auto text-neutral-300 dark:text-neutral-600 mb-2" />
          <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
            No tienes recordatorios configurados
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Abre cualquier entrega del cronograma y programa un aviso en la pestaña Alertas.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((rec) => {
            const entrega = entregaMap.get(rec.entregaId);
            if (!entrega) return null;
            const comp = compMap.get(entrega.competenciaId);
            const deadline = formatRelativeDeadline(
              entrega.fechaEntregaISO,
              entrega.estado
            );

            return (
              <article
                key={rec.id}
                className={`bg-white dark:bg-[#161D19] border rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  rec.reconocido || !rec.activo
                    ? 'border-neutral-200/80 dark:border-neutral-800/70 opacity-80'
                    : 'border-neutral-200 dark:border-neutral-800'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="font-medium text-neutral-700 dark:text-neutral-200">
                      {comp?.nombreCorto}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Aviso: {formatFullDateTime(rec.dispararEnISO)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#D97706] dark:text-[#FBBF24] font-medium">
                      {deadline.label}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenEntrega(entrega.id)}
                    className="text-left text-base font-semibold text-neutral-900 dark:text-neutral-100 hover:text-[#007A33] dark:hover:text-[#4ADE80] transition-colors cursor-pointer"
                  >
                    {entrega.titulo}
                  </button>

                  {rec.notaAlerta && (
                    <p className="text-sm text-neutral-600 dark:text-neutral-300">
                      {rec.notaAlerta}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      playReminderTone();
                      onTestReminder(entrega, rec.notaAlerta);
                    }}
                    className="min-h-[44px] px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 text-[#007A33] dark:text-[#4ADE80]" />
                    <span>Probar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSnoozeRecordatorio(rec.id)}
                    className="min-h-[44px] px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Posponer 1d</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onAcknowledgeRecordatorio(rec.id)}
                    className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                      rec.reconocido
                        ? 'bg-[#EEF4F0] dark:bg-[#007A33]/20 text-[#005C26] dark:text-[#4ADE80]'
                        : 'bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-white text-white dark:text-neutral-900'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span>{rec.reconocido ? 'Atendido' : 'Marcar listo'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleRecordatorio(rec.id)}
                    aria-label={
                      rec.activo ? 'Pausar recordatorio' : 'Activar recordatorio'
                    }
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
                  >
                    {rec.activo ? (
                      <Bell className="w-4 h-4 text-[#007A33] dark:text-[#4ADE80]" />
                    ) : (
                      <BellOff className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

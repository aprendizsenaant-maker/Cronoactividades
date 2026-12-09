import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Film,
  Mic,
  Paperclip,
  StickyNote,
} from 'lucide-react';
import { Competencia, EntregaFinal } from '../types/academic';
import { formatFullDateTime, formatRelativeDeadline } from '../utils/dateHelpers';

interface DeliveryCardProps {
  entrega: EntregaFinal;
  competencia?: Competencia;
  notesCount: number;
  mediaCount: number;
  hasAudioOrVideo: boolean;
  activeReminderCount: number;
  onOpenDetail: (id: string) => void;
  onToggleComplete: (id: string) => void;
}

export function DeliveryCard({
  entrega,
  competencia,
  notesCount,
  mediaCount,
  hasAudioOrVideo,
  activeReminderCount,
  onOpenDetail,
  onToggleComplete,
}: DeliveryCardProps) {
  const deadline = formatRelativeDeadline(entrega.fechaEntregaISO, entrega.estado);
  const completedChecks = entrega.checklist.filter((c) => c.done).length;
  const totalChecks = entrega.checklist.length;
  const progressPct =
    totalChecks > 0 ? Math.round((completedChecks / totalChecks) * 100) : 0;

  const isDone = entrega.estado === 'entregada';

  const urgencyColorClass =
    deadline.urgency === 'overdue'
      ? 'text-[#DC2626] dark:text-[#F87171]'
      : deadline.urgency === 'urgent'
        ? 'text-[#D97706] dark:text-[#FBBF24]'
        : deadline.urgency === 'done'
          ? 'text-[#007A33] dark:text-[#4ADE80]'
          : 'text-neutral-600 dark:text-neutral-300';

  const statusText =
    entrega.estado === 'entregada'
      ? 'Entregada'
      : entrega.estado === 'en_progreso'
        ? 'En progreso'
        : 'Pendiente';

  const priorityText =
    entrega.prioridad === 'alta'
      ? 'Prioridad alta'
      : entrega.prioridad === 'media'
        ? 'Prioridad media'
        : 'Prioridad baja';

  const revisionLabel =
    entrega.revisionEstado === 'aprobada'
      ? 'Revisión: Aprobada'
      : entrega.revisionEstado === 'ajustes'
        ? 'Revisión: Requiere ajustes'
        : entrega.revisionEstado === 'en_revision'
          ? 'Revisión: En curso'
          : null;

  return (
    <article
      className={`bg-white dark:bg-[#161D19] border rounded-2xl transition-colors ${
        isDone
          ? 'border-neutral-200/80 dark:border-neutral-800/70 opacity-85'
          : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
      }`}
    >
      <div className="p-4 sm:p-5 flex items-start gap-3 sm:gap-4">
        {/* Completion Toggle Button (>=44px hitbox) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleComplete(entrega.id);
          }}
          aria-label={
            isDone
              ? `Marcar ${entrega.titulo} como pendiente`
              : `Marcar ${entrega.titulo} como entregada`
          }
          className="min-w-[44px] min-h-[44px] -ml-2 -mt-1.5 flex items-center justify-center rounded-xl text-neutral-400 dark:text-neutral-500 hover:text-[#007A33] dark:hover:text-[#4ADE80] hover:bg-[#EEF4F0] dark:hover:bg-[#007A33]/20 transition-colors cursor-pointer shrink-0"
        >
          {isDone ? (
            <CheckCircle2 className="w-6 h-6 text-[#007A33] dark:text-[#4ADE80]" aria-hidden="true" />
          ) : (
            <Circle className="w-6 h-6" aria-hidden="true" />
          )}
        </button>

        {/* Main Card Body (clickable to inspect) */}
        <button
          type="button"
          onClick={() => onOpenDetail(entrega.id)}
          className="flex-1 min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007A33] dark:focus-visible:ring-[#4ADE80] rounded-lg"
        >
          {/* Quiet unboxed metadata line (Zero-Pill Discipline) */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            <span className="font-medium text-neutral-700 dark:text-neutral-200">
              {competencia?.nombreCorto ?? 'Competencia TGO'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{entrega.rapCodigo}</span>
            <span aria-hidden="true">·</span>
            <span>Evidencia de {entrega.evidenciaTipo}</span>
            {revisionLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    entrega.revisionEstado === 'aprobada'
                      ? 'font-medium text-[#007A33] dark:text-[#4ADE80]'
                      : entrega.revisionEstado === 'ajustes'
                        ? 'font-medium text-[#DC2626] dark:text-[#F87171]'
                        : 'font-medium text-[#D97706] dark:text-[#FBBF24]'
                  }
                >
                  {revisionLabel}
                </span>
              </>
            )}
          </div>

          <h3
            className={`mt-1.5 text-base sm:text-[17px] font-semibold leading-snug ${
              isDone
                ? 'line-through text-neutral-500 dark:text-neutral-500'
                : 'text-neutral-900 dark:text-neutral-100'
            }`}
          >
            {entrega.titulo}
          </h3>

          {/* Explicit Deadline + Status + Priority Row */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-[13px]">
            <span className={`inline-flex items-center gap-1.5 font-medium tabular-nums ${urgencyColorClass}`}>
              {deadline.urgency === 'overdue' || deadline.urgency === 'urgent' ? (
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{deadline.label}</span>
              <span className="text-neutral-400 dark:text-neutral-500 font-normal">
                ({formatFullDateTime(entrega.fechaEntregaISO)})
              </span>
            </span>
          </div>

          {/* Checklist Progress + Dynamic Context Counters */}
          <div className="mt-3.5 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-[140px]">
              {totalChecks > 0 && (
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#007A33] dark:bg-[#22C55E] rounded-full transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                    {completedChecks}/{totalChecks}
                  </span>
                </div>
              )}
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {statusText} · {priorityText}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              {notesCount > 0 && (
                <span className="inline-flex items-center gap-1" title="Notas clave">
                  <StickyNote className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" aria-hidden="true" />
                  <span>{notesCount}</span>
                </span>
              )}
              {mediaCount > 0 && (
                <span
                  className="inline-flex items-center gap-1"
                  title="Recursos multimedia"
                >
                  {hasAudioOrVideo ? (
                    <Film className="w-3.5 h-3.5 text-[#007A33] dark:text-[#4ADE80]" aria-hidden="true" />
                  ) : (
                    <Paperclip className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" aria-hidden="true" />
                  )}
                  <span>{mediaCount}</span>
                </span>
              )}
              {activeReminderCount > 0 && !isDone && (
                <span
                  className="inline-flex items-center gap-1 text-[#D97706] dark:text-[#FBBF24] font-medium"
                  title="Recordatorio activo"
                >
                  <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{activeReminderCount}</span>
                </span>
              )}
              {mediaCount === 0 && notesCount === 0 && (
                <span className="inline-flex items-center gap-1 text-neutral-400 dark:text-neutral-500">
                  <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Abrir detalle</span>
                </span>
              )}
            </div>
          </div>
        </button>

        {/* Subtle Disclosure Arrow */}
        <button
          type="button"
          onClick={() => onOpenDetail(entrega.id)}
          aria-label={`Ver detalles de ${entrega.titulo}`}
          className="min-w-[44px] min-h-[44px] -mr-2 -mt-1.5 flex items-center justify-center text-neutral-400 dark:text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 rounded-xl cursor-pointer shrink-0"
        >
          <ChevronRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

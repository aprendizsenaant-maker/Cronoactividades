import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSearch,
  Film,
  Search,
  StickyNote,
  Users,
} from 'lucide-react';
import {
  AprendizProfile,
  Competencia,
  EntregaFinal,
  MultimediaItem,
  NotaClave,
  RevisionEstado,
} from '../types/academic';
import { ADMIN_UNICO } from '../data/senaCurriculum';
import { formatFullDateTime, formatRelativeDeadline } from '../utils/dateHelpers';

interface AdminReviewViewProps {
  aprendices: AprendizProfile[];
  entregas: EntregaFinal[];
  competencias: Competencia[];
  notas: NotaClave[];
  multimedia: MultimediaItem[];
  onOpenEntregaForReview: (entregaId: string) => void;
}

export function AdminReviewView({
  aprendices,
  entregas,
  competencias,
  notas,
  multimedia,
  onOpenEntregaForReview,
}: AdminReviewViewProps) {
  const [aprendizFilter, setAprendizFilter] = useState<string>('todos');
  const [revisionFilter, setRevisionFilter] = useState<'todas' | RevisionEstado>('todas');
  const [compFilter, setCompFilter] = useState<string>('todas');
  const [searchQuery, setSearchQuery] = useState('');

  const aprendizMap = useMemo(
    () => new Map(aprendices.map((a) => [a.id, a])),
    [aprendices]
  );
  const compMap = useMemo(
    () => new Map(competencias.map((c) => [c.id, c])),
    [competencias]
  );

  const metrics = useMemo(() => {
    const total = entregas.length;
    const sinRevisar = entregas.filter((e) => e.revisionEstado === 'sin_revisar').length;
    const enRevision = entregas.filter((e) => e.revisionEstado === 'en_revision').length;
    const aprobadas = entregas.filter((e) => e.revisionEstado === 'aprobada').length;
    const ajustes = entregas.filter((e) => e.revisionEstado === 'ajustes').length;
    return { total, sinRevisar, enRevision, aprobadas, ajustes };
  }, [entregas]);

  const filteredEntregas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...entregas]
      .filter((e) => {
        if (aprendizFilter !== 'todos' && e.aprendizId !== aprendizFilter) return false;
        if (revisionFilter !== 'todas' && e.revisionEstado !== revisionFilter) return false;
        if (compFilter !== 'todas' && e.competenciaId !== compFilter) return false;
        if (q) {
          const aprName = aprendizMap.get(e.aprendizId)?.nombre.toLowerCase() ?? '';
          const compName = compMap.get(e.competenciaId)?.nombreCorto.toLowerCase() ?? '';
          return (
            e.titulo.toLowerCase().includes(q) ||
            aprName.includes(q) ||
            compName.includes(q) ||
            e.rapCodigo.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        const order: Record<RevisionEstado, number> = {
          sin_revisar: 0,
          en_revision: 1,
          ajustes: 2,
          aprobada: 3,
        };
        if (order[a.revisionEstado] !== order[b.revisionEstado]) {
          return order[a.revisionEstado] - order[b.revisionEstado];
        }
        return (
          new Date(a.fechaEntregaISO).getTime() -
          new Date(b.fechaEntregaISO).getTime()
        );
      });
  }, [entregas, aprendizFilter, revisionFilter, compFilter, searchQuery, aprendizMap, compMap]);

  const renderRevisionBadge = (rev: RevisionEstado) => {
    switch (rev) {
      case 'aprobada':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#007A33] dark:text-[#4ADE80]">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Aprobada</span>
          </span>
        );
      case 'ajustes':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#DC2626] dark:text-[#F87171]">
            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Requiere ajustes</span>
          </span>
        );
      case 'en_revision':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#D97706] dark:text-[#FBBF24]">
            <FileSearch className="w-3.5 h-3.5" aria-hidden="true" />
            <span>En revisión</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sin revisar</span>
          </span>
        );
    }
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#007A33] dark:text-[#4ADE80]">
            {ADMIN_UNICO.cargo} · Ficha {ADMIN_UNICO.ficha}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
            Consola de revisión administrativa
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Supervisa las entregas finales de todos los aprendices, verifica evidencias y registra el dictamen de revisión.
          </p>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Por revisar
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#D97706] dark:text-[#FBBF24]">
            {metrics.sinRevisar + metrics.enRevision}
          </p>
        </div>
        <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Aprobadas
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#007A33] dark:text-[#4ADE80]">
            {metrics.aprobadas}
          </p>
        </div>
        <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Requieren ajustes
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#DC2626] dark:text-[#F87171]">
            {metrics.ajustes}
          </p>
        </div>
        <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Aprendices activos
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900 dark:text-neutral-100">
            {aprendices.length}
          </p>
        </div>
      </div>

      {/* Apprentice Quick Filter Strip */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 inline-flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Filtrar por aprendiz</span>
        </p>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setAprendizFilter('todos')}
            className={`min-h-[44px] px-4 rounded-xl border text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              aprendizFilter === 'todos'
                ? 'bg-neutral-900 dark:bg-neutral-100 border-neutral-900 dark:border-neutral-100 text-white dark:text-neutral-900'
                : 'bg-white dark:bg-[#161D19] border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
            }`}
          >
            Todos ({entregas.length})
          </button>

          {aprendices.map((apr) => {
            const count = entregas.filter((e) => e.aprendizId === apr.id).length;
            const active = aprendizFilter === apr.id;
            return (
              <button
                key={apr.id}
                type="button"
                onClick={() => setAprendizFilter(active ? 'todos' : apr.id)}
                className={`min-h-[44px] px-4 rounded-xl border text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#007A33] dark:bg-[#058F3E] border-[#007A33] dark:border-[#058F3E] text-white'
                    : 'bg-white dark:bg-[#161D19] border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                {apr.nombre} · {apr.gaes} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Search + Competency + Review State Filters */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-neutral-400 dark:text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por aprendiz, evidencia, RAP o competencia..."
              className="w-full min-h-[44px] pl-10 pr-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161D19] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#007A33]"
            />
          </div>

          <select
            aria-label="Filtrar por competencia"
            value={compFilter}
            onChange={(e) => setCompFilter(e.target.value)}
            className="min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161D19] text-sm text-neutral-700 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
          >
            <option value="todas">Todas las competencias</option>
            {competencias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombreCorto}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 p-1 bg-neutral-200/70 dark:bg-neutral-800/80 rounded-xl overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'todas', label: 'Todas' },
              { id: 'sin_revisar', label: 'Sin revisar' },
              { id: 'en_revision', label: 'En revisión' },
              { id: 'ajustes', label: 'Con ajustes' },
              { id: 'aprobada', label: 'Aprobadas' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRevisionFilter(tab.id)}
              className={`flex-1 min-w-[92px] min-h-[38px] px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                revisionFilter === tab.id
                  ? 'bg-white dark:bg-[#161D19] text-neutral-900 dark:text-neutral-100 shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Deliveries Review Queue */}
      {filteredEntregas.length === 0 ? (
        <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-10 text-center">
          <ClipboardCheck className="w-10 h-10 mx-auto text-neutral-300 dark:text-neutral-600 mb-2" />
          <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
            No hay entregas que coincidan con los filtros seleccionados
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEntregas.map((entrega) => {
            const apr = aprendizMap.get(entrega.aprendizId);
            const comp = compMap.get(entrega.competenciaId);
            const deadline = formatRelativeDeadline(
              entrega.fechaEntregaISO,
              entrega.estado
            );
            const doneChecks = entrega.checklist.filter((c) => c.done).length;
            const totalChecks = entrega.checklist.length;
            const mediaCount = multimedia.filter(
              (m) => m.entregaId === entrega.id
            ).length;
            const notesCount = notas.filter(
              (n) => n.entregaId === entrega.id
            ).length;

            return (
              <article
                key={entrega.id}
                className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                      {apr?.nombre ?? 'Aprendiz'} ({apr?.gaes ?? 'GAES'})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{comp?.nombreCorto}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{entrega.rapCodigo}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entrega.evidenciaTipo}</span>
                  </div>

                  <h2 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
                    {entrega.titulo}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                    {renderRevisionBadge(entrega.revisionEstado)}
                    <span>
                      Entrega aprendiz:{' '}
                      <strong className="font-medium text-neutral-700 dark:text-neutral-200">
                        {entrega.estado === 'entregada'
                          ? 'Entregada'
                          : entrega.estado === 'en_progreso'
                            ? 'En progreso'
                            : 'Pendiente'}
                      </strong>
                    </span>
                    <span>
                      {deadline.label} ({formatFullDateTime(entrega.fechaEntregaISO)})
                    </span>
                  </div>

                  <div className="pt-1 flex flex-wrap items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                    <span>
                      Checklist: {doneChecks}/{totalChecks}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <StickyNote className="w-3.5 h-3.5" aria-hidden="true" />
                      {notesCount} notas
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Film className="w-3.5 h-3.5" aria-hidden="true" />
                      {mediaCount} multimedia
                    </span>
                  </div>

                  {entrega.comentarioAdmin && (
                    <p className="text-xs text-neutral-600 dark:text-neutral-300 bg-neutral-50 dark:bg-[#101613] border border-neutral-100 dark:border-neutral-800 rounded-xl px-3 py-2 mt-1">
                      Observación registrada: “{entrega.comentarioAdmin}”
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenEntregaForReview(entrega.id)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#007A33] hover:bg-[#006128] dark:bg-[#058F3E] text-white text-sm font-medium inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Revisar entrega</span>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

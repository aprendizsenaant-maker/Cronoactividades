import { ArrowRight, BookOpen, Plus } from 'lucide-react';
import { Competencia, EntregaFinal } from '../types/academic';

interface CompetenciesViewProps {
  competencias: Competencia[];
  entregas: EntregaFinal[];
  onFilterByCompetencia: (competenciaId: string) => void;
  onNewDeliveryForCompetencia: (competenciaId: string) => void;
}

export function CompetenciesView({
  competencias,
  entregas,
  onFilterByCompetencia,
  onNewDeliveryForCompetencia,
}: CompetenciesViewProps) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#007A33] dark:text-[#4ADE80]">
            Programa TGO en Gestión Empresarial · SENA
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
            Competencias del proyecto formativo
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400 max-w-2xl">
            Monitorea el cumplimiento de entregas finales por cada competencia técnica y accede rápido a sus evidencias programadas.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {competencias.map((comp) => {
          const items = entregas.filter((e) => e.competenciaId === comp.id);
          const doneCount = items.filter((e) => e.estado === 'entregada').length;
          const pendingCount = items.length - doneCount;
          const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;

          return (
            <article
              key={comp.id}
              className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="font-mono font-medium text-neutral-700 dark:text-neutral-200">
                    Cód. {comp.codigo}
                  </span>
                  <span>
                    {comp.trimestre} · {comp.horasTotales} h
                  </span>
                </div>

                <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 leading-snug">
                  {comp.nombreCorto}
                </h2>

                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {comp.instructor}
                </p>

                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {comp.resultadoPrincipal}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-600 dark:text-neutral-400">
                    <span className="font-semibold text-neutral-900 dark:text-neutral-100 tabular-nums">
                      {doneCount}/{items.length}
                    </span>{' '}
                    entregas completadas
                    {pendingCount > 0 ? ` · ${pendingCount} pendiente${pendingCount > 1 ? 's' : ''}` : ''}
                  </span>
                  <span className="font-mono font-semibold text-[#007A33] dark:text-[#4ADE80] tabular-nums">
                    {pct}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#007A33] dark:bg-[#22C55E] rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onFilterByCompetencia(comp.id)}
                    className="min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-medium text-[#007A33] dark:text-[#4ADE80] hover:bg-[#EEF4F0] dark:hover:bg-[#007A33]/20 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Ver entregas</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNewDeliveryForCompetencia(comp.id)}
                    aria-label={`Programar entrega para ${comp.nombreCorto}`}
                    className="min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Programar</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

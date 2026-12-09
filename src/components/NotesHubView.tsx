import { useMemo, useState } from 'react';
import { Pin, Plus, Search, StickyNote, Trash2 } from 'lucide-react';
import {
  Competencia,
  EntregaFinal,
  NotaCategoria,
  NotaClave,
} from '../types/academic';
import { formatShortDate } from '../utils/dateHelpers';

interface NotesHubViewProps {
  notas: NotaClave[];
  competencias: Competencia[];
  entregas: EntregaFinal[];
  onAddNota: (nota: Omit<NotaClave, 'id' | 'creadaEnISO'>) => void;
  onTogglePinNota: (id: string) => void;
  onDeleteNota: (id: string) => void;
  onOpenEntrega: (entregaId: string) => void;
}

export function NotesHubView({
  notas,
  competencias,
  entregas,
  onAddNota,
  onTogglePinNota,
  onDeleteNota,
  onOpenEntrega,
}: NotesHubViewProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<NotaCategoria | 'todas'>('todas');
  const [showNewForm, setShowNewForm] = useState(false);

  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [categoria, setCategoria] = useState<NotaCategoria>('criterio');
  const [competenciaId, setCompetenciaId] = useState(competencias[0]?.id ?? '');
  const [entregaId, setEntregaId] = useState<string>('');

  const compMap = useMemo(
    () => new Map(competencias.map((c) => [c.id, c])),
    [competencias]
  );
  const entregaMap = useMemo(
    () => new Map(entregas.map((e) => [e.id, e])),
    [entregas]
  );

  const filteredNotas = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...notas]
      .filter((n) => {
        if (catFilter !== 'todas' && n.categoria !== catFilter) return false;
        if (!q) return true;
        return (
          n.titulo.toLowerCase().includes(q) ||
          n.contenido.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.fijada !== b.fijada) return a.fijada ? -1 : 1;
        return (
          new Date(b.creadaEnISO).getTime() - new Date(a.creadaEnISO).getTime()
        );
      });
  }, [notas, catFilter, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !contenido.trim()) return;
    onAddNota({
      titulo: titulo.trim(),
      contenido: contenido.trim(),
      categoria,
      competenciaId,
      entregaId: entregaId || null,
      fijada: false,
    });
    setTitulo('');
    setContenido('');
    setShowNewForm(false);
  };

  const labelCategoria = (cat: NotaCategoria) => {
    switch (cat) {
      case 'criterio':
        return 'Criterio de evaluación';
      case 'instructor':
        return 'Tip del instructor';
      case 'concepto':
        return 'Concepto clave';
      case 'checklist':
        return 'Checklist de entrega';
    }
  };

  const inputClass =
    'min-h-[44px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#101613] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#007A33] dark:focus:ring-[#22C55E]';

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#007A33] dark:text-[#4ADE80]">
            Repositorio de estudio · Gestión Empresarial
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
            Notas clave y criterios
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Centraliza observaciones de instructores, normas APA/ICONTEC y apuntes críticos para tus sustentaciones.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewForm((s) => !s)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-white text-white dark:text-neutral-900 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva nota clave</span>
        </button>
      </div>

      {showNewForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-4"
        >
          <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Crear nota clave
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Título de la nota..."
              className={inputClass}
            />
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as NotaCategoria)}
              className={inputClass}
            >
              <option value="criterio">Criterio de evaluación</option>
              <option value="instructor">Tip del instructor</option>
              <option value="concepto">Concepto clave</option>
              <option value="checklist">Checklist de entrega</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={competenciaId}
              onChange={(e) => setCompetenciaId(e.target.value)}
              className={inputClass}
            >
              {competencias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombreCorto}
                </option>
              ))}
            </select>

            <select
              value={entregaId}
              onChange={(e) => setEntregaId(e.target.value)}
              className={inputClass}
            >
              <option value="">Nota general de la competencia</option>
              {entregas.map((e) => (
                <option key={e.id} value={e.id}>
                  Entrega: {e.titulo}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={3}
            required
            value={contenido}
            onChange={(e) => setContenido(e.target.value)}
            placeholder="Escribe el detalle clave..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#101613] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#007A33] dark:focus:ring-[#22C55E]"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="min-h-[44px] px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#007A33] hover:bg-[#006128] dark:bg-[#058F3E] text-white text-sm font-medium cursor-pointer"
            >
              Guardar nota
            </button>
          </div>
        </form>
      )}

      {/* Search & Category Segmented Controls */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-neutral-400 dark:text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar en notas clave, fórmulas o criterios..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161D19] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#007A33] dark:focus:ring-[#22C55E]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-neutral-200/70 dark:bg-neutral-800/80 rounded-xl overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'todas', label: 'Todas' },
              { id: 'criterio', label: 'Criterios' },
              { id: 'instructor', label: 'Instructor' },
              { id: 'concepto', label: 'Conceptos' },
              { id: 'checklist', label: 'Checklist' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCatFilter(tab.id)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                catFilter === tab.id
                  ? 'bg-white dark:bg-[#161D19] text-neutral-900 dark:text-neutral-100 shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredNotas.length === 0 ? (
        <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-10 text-center">
          <StickyNote className="w-10 h-10 mx-auto text-neutral-300 dark:text-neutral-600 mb-2" />
          <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
            No se encontraron notas clave con este filtro
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Prueba otra categoría o crea una nueva nota de estudio.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotas.map((nota) => {
            const comp = compMap.get(nota.competenciaId);
            const entrega = nota.entregaId ? entregaMap.get(nota.entregaId) : null;

            return (
              <article
                key={nota.id}
                className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">
                      <span className="font-medium text-neutral-700 dark:text-neutral-200">
                        {labelCategoria(nota.categoria)}
                      </span>{' '}
                      · <span>{comp?.nombreCorto ?? 'General'}</span> ·{' '}
                      <span className="tabular-nums">
                        {formatShortDate(nota.creadaEnISO)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 -mt-1 -mr-1">
                      <button
                        type="button"
                        onClick={() => onTogglePinNota(nota.id)}
                        aria-label={nota.fijada ? 'Desfijar nota' : 'Fijar nota'}
                        className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl cursor-pointer ${
                          nota.fijada
                            ? 'text-[#007A33] dark:text-[#4ADE80] bg-[#EEF4F0] dark:bg-[#007A33]/20'
                            : 'text-neutral-400 dark:text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                        }`}
                      >
                        <Pin className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNota(nota.id)}
                        aria-label="Eliminar nota"
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-neutral-400 hover:text-[#DC2626] dark:hover:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                    {nota.titulo}
                  </h3>
                  <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    {nota.contenido}
                  </p>
                </div>

                {entrega && (
                  <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800">
                    <button
                      type="button"
                      onClick={() => onOpenEntrega(entrega.id)}
                      className="text-xs font-medium text-[#007A33] dark:text-[#4ADE80] hover:underline text-left cursor-pointer"
                    >
                      Entrega vinculada: {entrega.titulo} →
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

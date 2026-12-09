import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  ChecklistItem,
  Competencia,
  EntregaEstado,
  EntregaFinal,
  EvidenciaTipo,
  Prioridad,
} from '../types/academic';
import { toLocalInputDateTime } from '../utils/dateHelpers';

interface DeliveryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  competencias: Competencia[];
  initialEntrega?: EntregaFinal | null;
  defaultCompetenciaId?: string;
  activeAprendizId: string;
  onSave: (data: Omit<EntregaFinal, 'id'>, existingId?: string) => void;
}

export function DeliveryFormModal({
  isOpen,
  onClose,
  competencias,
  initialEntrega,
  defaultCompetenciaId,
  activeAprendizId,
  onSave,
}: DeliveryFormModalProps) {
  const [titulo, setTitulo] = useState('');
  const [competenciaId, setCompetenciaId] = useState(competencias[0]?.id ?? '');
  const [rapCodigo, setRapCodigo] = useState('RAP 01');
  const [evidenciaTipo, setEvidenciaTipo] = useState<EvidenciaTipo>('Producto');
  const [fechaLocal, setFechaLocal] = useState('');
  const [estado, setEstado] = useState<EntregaEstado>('pendiente');
  const [prioridad, setPrioridad] = useState<Prioridad>('alta');
  const [ficha, setFicha] = useState('2874910');
  const [descripcion, setDescripcion] = useState('');
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [nuevoCriterio, setNuevoCriterio] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialEntrega) {
      setTitulo(initialEntrega.titulo);
      setCompetenciaId(initialEntrega.competenciaId);
      setRapCodigo(initialEntrega.rapCodigo);
      setEvidenciaTipo(initialEntrega.evidenciaTipo);
      setFechaLocal(toLocalInputDateTime(initialEntrega.fechaEntregaISO));
      setEstado(initialEntrega.estado);
      setPrioridad(initialEntrega.prioridad);
      setFicha(initialEntrega.ficha);
      setDescripcion(initialEntrega.descripcion);
      setChecklist(initialEntrega.checklist);
    } else {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 4);
      tomorrow.setHours(23, 59, 0, 0);

      setTitulo('');
      setCompetenciaId(defaultCompetenciaId || competencias[0]?.id || '');
      setRapCodigo('RAP 04');
      setEvidenciaTipo('Producto');
      setFechaLocal(toLocalInputDateTime(tomorrow.toISOString()));
      setEstado('pendiente');
      setPrioridad('alta');
      setFicha('2874910');
      setDescripcion('');
      setChecklist([
        {
          id: `chk-${Date.now()}-1`,
          text: 'Verificar cumplimiento de rúbrica y formato SENA',
          done: false,
        },
        {
          id: `chk-${Date.now()}-2`,
          text: 'Cargar evidencia final en plataforma Zajuna',
          done: false,
        },
      ]);
    }
    setNuevoCriterio('');
  }, [isOpen, initialEntrega, defaultCompetenciaId, competencias]);

  if (!isOpen) return null;

  const handleAddChecklist = () => {
    const trimmed = nuevoCriterio.trim();
    if (!trimmed) return;
    setChecklist((prev) => [
      ...prev,
      { id: `chk-${Date.now()}`, text: trimmed, done: false },
    ]);
    setNuevoCriterio('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !fechaLocal) return;
    onSave(
      {
        aprendizId: initialEntrega?.aprendizId ?? activeAprendizId,
        titulo: titulo.trim(),
        competenciaId,
        rapCodigo: rapCodigo.trim() || 'RAP 01',
        evidenciaTipo,
        fechaEntregaISO: new Date(fechaLocal).toISOString(),
        estado,
        prioridad,
        ficha: ficha.trim() || '2874910',
        descripcion:
          descripcion.trim() ||
          'Entrega final programada dentro del proyecto formativo TGO en Gestión Empresarial.',
        checklist,
        revisionEstado: initialEntrega?.revisionEstado ?? 'sin_revisar',
        comentarioAdmin: initialEntrega?.comentarioAdmin,
        fechaRevisionISO: initialEntrega?.fechaRevisionISO,
      },
      initialEntrega?.id
    );
    onClose();
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#101613] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#007A33] dark:focus:ring-[#22C55E] focus:border-transparent';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delivery-form-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-xl bg-white dark:bg-[#161D19] rounded-t-3xl md:rounded-2xl shadow-xl border border-transparent dark:border-neutral-800 max-h-[92dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:hidden w-10 h-1.5 bg-neutral-300 dark:bg-neutral-700 rounded-full mx-auto mt-3 mb-1 shrink-0" />

        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-4 shrink-0">
          <h2
            id="delivery-form-title"
            className="text-lg font-bold text-neutral-900 dark:text-neutral-100"
          >
            {initialEntrega ? 'Editar entrega final' : 'Programar entrega final'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          <div>
            <label
              htmlFor="entrega-titulo"
              className="block text-sm font-medium text-neutral-800 dark:text-neutral-200 mb-1.5"
            >
              Nombre de la entrega o evidencia final
            </label>
            <input
              id="entrega-titulo"
              type="text"
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Informe de Diagnóstico Estratégico MIPYME"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="entrega-comp"
                className="block text-sm font-medium text-neutral-800 dark:text-neutral-200 mb-1.5"
              >
                Competencia TGO
              </label>
              <select
                id="entrega-comp"
                value={competenciaId}
                onChange={(e) => setCompetenciaId(e.target.value)}
                className={inputClass}
              >
                {competencias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombreCorto} ({c.codigo})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="entrega-fecha"
                className="block text-sm font-medium text-neutral-800 dark:text-neutral-200 mb-1.5"
              >
                Fecha y hora límite
              </label>
              <input
                id="entrega-fecha"
                type="datetime-local"
                required
                value={fechaLocal}
                onChange={(e) => setFechaLocal(e.target.value)}
                className={`${inputClass} tabular-nums dark:[color-scheme:dark]`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="entrega-rap"
                className="block text-sm font-medium text-neutral-800 dark:text-neutral-200 mb-1.5"
              >
                Código RAP
              </label>
              <input
                id="entrega-rap"
                type="text"
                value={rapCodigo}
                onChange={(e) => setRapCodigo(e.target.value)}
                placeholder="RAP 04"
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label
                htmlFor="entrega-tipo"
                className="block text-sm font-medium text-neutral-800 dark:text-neutral-200 mb-1.5"
              >
                Tipo de evidencia
              </label>
              <select
                id="entrega-tipo"
                value={evidenciaTipo}
                onChange={(e) => setEvidenciaTipo(e.target.value as EvidenciaTipo)}
                className={inputClass}
              >
                <option value="Producto">Producto</option>
                <option value="Desempeño">Desempeño</option>
                <option value="Conocimiento">Conocimiento</option>
              </select>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label
                htmlFor="entrega-prioridad"
                className="block text-sm font-medium text-neutral-800 dark:text-neutral-200 mb-1.5"
              >
                Prioridad
              </label>
              <select
                id="entrega-prioridad"
                value={prioridad}
                onChange={(e) => setPrioridad(e.target.value as Prioridad)}
                className={inputClass}
              >
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="entrega-desc"
              className="block text-sm font-medium text-neutral-800 dark:text-neutral-200 mb-1.5"
            >
              Descripción y lineamientos
            </label>
            <textarea
              id="entrega-desc"
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Detalla los entregables exigidos por el instructor, formato de subida y criterios clave..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#101613] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#007A33] dark:focus:ring-[#22C55E]"
            />
          </div>

          {/* Initial Checklist Builder */}
          <div>
            <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200 mb-1.5">
              Criterios de entrega (Checklist)
            </p>
            <div className="space-y-2 mb-2">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-neutral-50 dark:bg-[#101613] border border-neutral-200 dark:border-neutral-800 text-sm"
                >
                  <span className="text-neutral-700 dark:text-neutral-300 truncate">
                    {item.text}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setChecklist((prev) => prev.filter((c) => c.id !== item.id))
                    }
                    aria-label="Eliminar criterio"
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center text-neutral-400 hover:text-[#DC2626] dark:hover:text-[#F87171] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={nuevoCriterio}
                onChange={(e) => setNuevoCriterio(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddChecklist();
                  }
                }}
                placeholder="Añadir criterio de verificación..."
                className={inputClass}
              />
              <button
                type="button"
                onClick={handleAddChecklist}
                className="min-h-[44px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-sm font-medium inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Añadir</span>
              </button>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-neutral-100 dark:border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#007A33] hover:bg-[#006128] dark:bg-[#058F3E] dark:hover:bg-[#007A33] text-white text-sm font-medium cursor-pointer"
            >
              {initialEntrega ? 'Guardar cambios' : 'Guardar entrega'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

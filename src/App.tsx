import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  Film,
  Mic,
  Pin,
  Plus,
  RotateCcw,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import {
  ADMIN_UNICO,
  COMPETENCIAS_TGO,
  INITIAL_APRENDICES,
  SENA_FICHA_DEFAULT,
  createInitialEntregas,
  createInitialMultimedia,
  createInitialNotas,
  createInitialRecordatorios,
} from './data/senaCurriculum';
import {
  AprendizProfile,
  EntregaEstado,
  EntregaFinal,
  MultimediaItem,
  NavTab,
  NotaClave,
  Recordatorio,
  RevisionEstado,
  ToastNotification,
  UserRole,
} from './types/academic';
import {
  formatFullDateTime,
  formatRelativeDeadline,
  getDateKey,
} from './utils/dateHelpers';
import { LandingPage } from './components/LandingPage';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { DateScroller } from './components/DateScroller';
import { DeliveryCard } from './components/DeliveryCard';
import { DeliveryDetailSheet } from './components/DeliveryDetailSheet';
import { DeliveryFormModal } from './components/DeliveryFormModal';
import { CompetenciesView } from './components/CompetenciesView';
import { NotesHubView } from './components/NotesHubView';
import { RemindersView } from './components/RemindersView';
import { AdminReviewView } from './components/AdminReviewView';
import { MultimediaModal } from './components/MultimediaModal';

const STORAGE_KEY = 'cronosena_tgo_gestion_v1';
const THEME_STORAGE_KEY = 'cronosena_theme';

interface PersistedState {
  aprendices: AprendizProfile[];
  entregas: EntregaFinal[];
  notas: NotaClave[];
  multimedia: MultimediaItem[];
  recordatorios: Recordatorio[];
}

function createSeedState(): PersistedState {
  const now = new Date();
  return {
    aprendices: INITIAL_APRENDICES,
    entregas: createInitialEntregas(now),
    notas: createInitialNotas(now),
    multimedia: createInitialMultimedia(now),
    recordatorios: createInitialRecordatorios(now),
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.entregas)) return createSeedState();

    const aprendices =
      Array.isArray(parsed.aprendices) && parsed.aprendices.length > 0
        ? parsed.aprendices
        : INITIAL_APRENDICES;

    const entregas: EntregaFinal[] = parsed.entregas.map((e) => ({
      ...e,
      aprendizId: e.aprendizId || aprendices[0].id,
      revisionEstado: e.revisionEstado || 'sin_revisar',
    }));

    return {
      aprendices,
      entregas,
      notas: Array.isArray(parsed.notas) ? parsed.notas : [],
      multimedia: Array.isArray(parsed.multimedia) ? parsed.multimedia : [],
      recordatorios: Array.isArray(parsed.recordatorios) ? parsed.recordatorios : [],
    };
  } catch {
    return createSeedState();
  }
}

function loadInitialDark(): boolean {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches
    );
  } catch {
    return false;
  }
}

export default function App() {
  const [baseDate] = useState(() => new Date());
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [isDark, setIsDark] = useState<boolean>(() => loadInitialDark());

  // Role entry state: null = Landing Page
  const [activeRole, setActiveRole] = useState<UserRole | null>(null);
  const [activeAprendizId, setActiveAprendizId] = useState<string>(
    () => state.aprendices[0]?.id ?? 'apr-1'
  );

  const [activeTab, setActiveTab] = useState<NavTab>('cronograma');
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'todas' | EntregaEstado>('todas');
  const [compFilter, setCompFilter] = useState<string>('todas');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedEntregaId, setSelectedEntregaId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntrega, setEditingEntrega] = useState<EntregaFinal | null>(null);
  const [defaultFormCompId, setDefaultFormCompId] = useState<string | undefined>(
    undefined
  );
  const [previewMultimedia, setPreviewMultimedia] = useState<MultimediaItem | null>(
    null
  );
  const [toast, setToast] = useState<ToastNotification | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Handle storage quota exceeded silently
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 5500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const showToast = (
    titulo: string,
    mensaje: string,
    tipo: ToastNotification['tipo'] = 'info',
    entregaId?: string
  ) => {
    setToast({
      id: `toast-${Date.now()}`,
      titulo,
      mensaje,
      tipo,
      entregaId,
    });
  };

  const compMap = useMemo(
    () => new Map(COMPETENCIAS_TGO.map((c) => [c.id, c])),
    []
  );

  const aprendizMap = useMemo(
    () => new Map(state.aprendices.map((a) => [a.id, a])),
    [state.aprendices]
  );

  const activeAprendiz = aprendizMap.get(activeAprendizId) ?? state.aprendices[0];

  // Scope deliveries when in Aprendiz role; Admin sees all
  const roleScopedEntregas = useMemo(() => {
    if (activeRole === 'aprendiz') {
      return state.entregas.filter((e) => e.aprendizId === activeAprendizId);
    }
    return state.entregas;
  }, [state.entregas, activeRole, activeAprendizId]);

  const roleScopedEntregaIds = useMemo(
    () => new Set(roleScopedEntregas.map((e) => e.id)),
    [roleScopedEntregas]
  );

  const roleScopedRecordatorios = useMemo(
    () => state.recordatorios.filter((r) => roleScopedEntregaIds.has(r.entregaId)),
    [state.recordatorios, roleScopedEntregaIds]
  );

  const activeReminderCount = useMemo(
    () => roleScopedRecordatorios.filter((r) => r.activo && !r.reconocido).length,
    [roleScopedRecordatorios]
  );

  const sortedAndFilteredEntregas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...roleScopedEntregas]
      .filter((e) => {
        if (selectedDateKey && getDateKey(e.fechaEntregaISO) !== selectedDateKey) {
          return false;
        }
        if (statusFilter !== 'todas' && e.estado !== statusFilter) return false;
        if (compFilter !== 'todas' && e.competenciaId !== compFilter) return false;
        if (q) {
          const compName = compMap.get(e.competenciaId)?.nombreCorto.toLowerCase() ?? '';
          return (
            e.titulo.toLowerCase().includes(q) ||
            e.rapCodigo.toLowerCase().includes(q) ||
            compName.includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (a.estado === 'entregada' && b.estado !== 'entregada') return 1;
        if (a.estado !== 'entregada' && b.estado === 'entregada') return -1;
        return (
          new Date(a.fechaEntregaISO).getTime() -
          new Date(b.fechaEntregaISO).getTime()
        );
      });
  }, [
    roleScopedEntregas,
    selectedDateKey,
    statusFilter,
    compFilter,
    searchQuery,
    compMap,
  ]);

  const stats = useMemo(() => {
    const total = roleScopedEntregas.length;
    const completed = roleScopedEntregas.filter(
      (e) => e.estado === 'entregada'
    ).length;
    const pending = total - completed;
    const nextUpcoming = [...roleScopedEntregas]
      .filter((e) => e.estado !== 'entregada')
      .sort(
        (a, b) =>
          new Date(a.fechaEntregaISO).getTime() -
          new Date(b.fechaEntregaISO).getTime()
      )[0];
    return { total, completed, pending, nextUpcoming };
  }, [roleScopedEntregas]);

  const selectedEntrega = useMemo(
    () => state.entregas.find((e) => e.id === selectedEntregaId) ?? null,
    [state.entregas, selectedEntregaId]
  );

  // Handlers
  const handleAddAprendiz = (nombre: string, gaes: string): string => {
    const id = `apr-${Date.now()}`;
    const newProfile: AprendizProfile = {
      id,
      nombre,
      gaes,
      codigoFicha: '2874910',
    };
    setState((prev) => ({
      ...prev,
      aprendices: [...prev.aprendices, newProfile],
    }));
    showToast('Aprendiz registrado', `${nombre} (${gaes})`, 'exito');
    return id;
  };

  const handleToggleComplete = (id: string) => {
    setState((prev) => ({
      ...prev,
      entregas: prev.entregas.map((e) =>
        e.id === id
          ? {
              ...e,
              estado: e.estado === 'entregada' ? 'en_progreso' : 'entregada',
            }
          : e
      ),
    }));
  };

  const handleChangeEstado = (id: string, estado: EntregaEstado) => {
    setState((prev) => ({
      ...prev,
      entregas: prev.entregas.map((e) => (e.id === id ? { ...e, estado } : e)),
    }));
  };

  const handleSubmitAdminReview = (
    entregaId: string,
    revisionEstado: RevisionEstado,
    comentarioAdmin: string
  ) => {
    setState((prev) => ({
      ...prev,
      entregas: prev.entregas.map((e) =>
        e.id === entregaId
          ? {
              ...e,
              revisionEstado,
              comentarioAdmin: comentarioAdmin || undefined,
              fechaRevisionISO: new Date().toISOString(),
            }
          : e
      ),
    }));
    const label =
      revisionEstado === 'aprobada'
        ? 'Aprobada'
        : revisionEstado === 'ajustes'
          ? 'Marcada con ajustes'
          : 'En revisión';
    showToast('Revisión guardada', `Estado actualizado a: ${label}`, 'exito', entregaId);
  };

  const handleToggleChecklistItem = (entregaId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      entregas: prev.entregas.map((e) =>
        e.id === entregaId
          ? {
              ...e,
              checklist: e.checklist.map((c) =>
                c.id === itemId ? { ...c, done: !c.done } : c
              ),
            }
          : e
      ),
    }));
  };

  const handleAddChecklistItem = (entregaId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      entregas: prev.entregas.map((e) =>
        e.id === entregaId
          ? {
              ...e,
              checklist: [
                ...e.checklist,
                { id: `chk-${Date.now()}`, text, done: false },
              ],
            }
          : e
      ),
    }));
  };

  const handleSaveEntrega = (
    data: Omit<EntregaFinal, 'id'>,
    existingId?: string
  ) => {
    if (existingId) {
      setState((prev) => ({
        ...prev,
        entregas: prev.entregas.map((e) =>
          e.id === existingId ? { ...data, id: existingId } : e
        ),
      }));
      showToast('Entrega actualizada', data.titulo, 'exito', existingId);
    } else {
      const newId = `ent-${Date.now()}`;
      const newEntrega: EntregaFinal = { ...data, id: newId };
      const trigger = new Date(data.fechaEntregaISO);
      trigger.setDate(trigger.getDate() - 1);
      if (trigger.getTime() < Date.now()) {
        trigger.setTime(Date.now() + 3600 * 1000);
      }
      const autoReminder: Recordatorio = {
        id: `rec-${Date.now()}`,
        entregaId: newId,
        etiquetaAnticipacion: '1 día antes',
        dispararEnISO: trigger.toISOString(),
        activo: true,
        reconocido: false,
        notaAlerta: `Revisión final previa a entrega: ${data.titulo}`,
      };

      setState((prev) => ({
        ...prev,
        entregas: [newEntrega, ...prev.entregas],
        recordatorios: [autoReminder, ...prev.recordatorios],
      }));
      showToast(
        'Entrega programada',
        `${data.titulo} (con recordatorio automático)`,
        'exito',
        newId
      );
    }
  };

  const handleDeleteEntrega = (id: string) => {
    setState((prev) => ({
      ...prev,
      entregas: prev.entregas.filter((e) => e.id !== id),
      notas: prev.notas.filter((n) => n.entregaId !== id),
      multimedia: prev.multimedia.filter((m) => m.entregaId !== id),
      recordatorios: prev.recordatorios.filter((r) => r.entregaId !== id),
    }));
    showToast('Entrega eliminada', 'Se removió del cronograma.', 'info');
  };

  const handleAddNota = (nota: Omit<NotaClave, 'id' | 'creadaEnISO'>) => {
    const newNota: NotaClave = {
      ...nota,
      id: `nota-${Date.now()}`,
      creadaEnISO: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, notas: [newNota, ...prev.notas] }));
    showToast('Nota clave guardada', nota.titulo, 'exito');
  };

  const handleTogglePinNota = (notaId: string) => {
    setState((prev) => ({
      ...prev,
      notas: prev.notas.map((n) =>
        n.id === notaId ? { ...n, fijada: !n.fijada } : n
      ),
    }));
  };

  const handleDeleteNota = (notaId: string) => {
    setState((prev) => ({
      ...prev,
      notas: prev.notas.filter((n) => n.id !== notaId),
    }));
  };

  const handleAddMultimedia = (
    item: Omit<MultimediaItem, 'id' | 'creadoEnISO'>
  ) => {
    const newMedia: MultimediaItem = {
      ...item,
      id: `med-${Date.now()}`,
      creadoEnISO: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      multimedia: [newMedia, ...prev.multimedia],
    }));
    showToast('Recurso multimedia agregado', item.titulo, 'exito');
  };

  const handleDeleteMultimedia = (id: string) => {
    setState((prev) => ({
      ...prev,
      multimedia: prev.multimedia.filter((m) => m.id !== id),
    }));
  };

  const handleAddRecordatorio = (rec: Omit<Recordatorio, 'id'>) => {
    const newRec: Recordatorio = { ...rec, id: `rec-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      recordatorios: [newRec, ...prev.recordatorios],
    }));
    showToast('Recordatorio activado', rec.etiquetaAnticipacion, 'exito');
  };

  const handleToggleRecordatorio = (id: string) => {
    setState((prev) => ({
      ...prev,
      recordatorios: prev.recordatorios.map((r) =>
        r.id === id ? { ...r, activo: !r.activo } : r
      ),
    }));
  };

  const handleAcknowledgeRecordatorio = (id: string) => {
    setState((prev) => ({
      ...prev,
      recordatorios: prev.recordatorios.map((r) =>
        r.id === id ? { ...r, reconocido: !r.reconocido } : r
      ),
    }));
  };

  const handleSnoozeRecordatorio = (id: string) => {
    setState((prev) => ({
      ...prev,
      recordatorios: prev.recordatorios.map((r) => {
        if (r.id !== id) return r;
        const d = new Date(r.dispararEnISO);
        d.setDate(d.getDate() + 1);
        return {
          ...r,
          dispararEnISO: d.toISOString(),
          etiquetaAnticipacion: 'Pospuesto +1 día',
          reconocido: false,
          activo: true,
        };
      }),
    }));
    showToast('Recordatorio pospuesto', 'Se reprogramó para mañana.', 'info');
  };

  const handleDeleteRecordatorio = (id: string) => {
    setState((prev) => ({
      ...prev,
      recordatorios: prev.recordatorios.filter((r) => r.id !== id),
    }));
  };

  const handleTestReminder = (entrega: EntregaFinal, message?: string) => {
    const body = message || `Recuerda preparar: ${entrega.titulo}`;
    showToast(`Recordatorio · ${entrega.rapCodigo}`, body, 'recordatorio', entrega.id);
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      new Notification(`CronoSENA · ${entrega.titulo}`, { body });
    }
  };

  const handleResetDemo = () => {
    const fresh = createSeedState();
    setState(fresh);
    setActiveAprendizId(fresh.aprendices[0].id);
    setSelectedDateKey(null);
    setCompFilter('todas');
    setStatusFilter('todas');
    setSearchQuery('');
    showToast('Datos restablecidos', 'Se cargó el cronograma base del trimestre.', 'info');
  };

  const pinnedNotes = useMemo(
    () => state.notas.filter((n) => n.fijada).slice(0, 3),
    [state.notas]
  );

  const recentMedia = useMemo(
    () => state.multimedia.slice(0, 3),
    [state.multimedia]
  );

  // Render Landing Page when no role is selected yet
  if (activeRole === null) {
    return (
      <LandingPage
        aprendices={state.aprendices}
        selectedAprendizId={activeAprendizId}
        onSelectAprendizId={setActiveAprendizId}
        onAddAprendiz={handleAddAprendiz}
        onEnterAsAprendiz={(aprId) => {
          setActiveAprendizId(aprId);
          setActiveRole('aprendiz');
          setActiveTab('cronograma');
          setSelectedDateKey(null);
          setCompFilter('todas');
          setStatusFilter('todas');
        }}
        onEnterAsAdmin={() => {
          setActiveRole('administrador');
          setActiveTab('cronograma');
          setSelectedDateKey(null);
          setCompFilter('todas');
          setStatusFilter('todas');
        }}
        entregas={state.entregas}
        competencias={COMPETENCIAS_TGO}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F6] dark:bg-[#0B0F0D] text-[#111814] dark:text-neutral-100 transition-colors">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenNewDelivery={() => {
          setEditingEntrega(null);
          setDefaultFormCompId(undefined);
          setIsFormOpen(true);
        }}
        activeReminderCount={activeReminderCount}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        userRole={activeRole}
        onReturnToLanding={() => {
          setSelectedEntregaId(null);
          setActiveRole(null);
        }}
      />

      {/* Interactive Toast Alert */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-50 bg-[#111814] dark:bg-[#1D2621] text-white rounded-2xl p-4 shadow-xl border border-white/10 dark:border-neutral-700 flex items-start gap-3"
        >
          <div className="mt-0.5 shrink-0">
            {toast.tipo === 'recordatorio' ? (
              <Bell className="w-5 h-5 text-[#FBBF24]" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#4ADE80]" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">{toast.titulo}</p>
            <p className="text-xs text-neutral-300 mt-0.5 leading-relaxed">
              {toast.mensaje}
            </p>
            {toast.entregaId && (
              <button
                type="button"
                onClick={() => {
                  setSelectedEntregaId(toast.entregaId!);
                  setToast(null);
                }}
                className="mt-2 text-xs font-medium text-[#4ADE80] hover:underline cursor-pointer"
              >
                Abrir entrega →
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Cerrar aviso"
            className="min-w-[36px] min-h-[36px] -mr-1 -mt-1 flex items-center justify-center rounded-lg text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-12">
        {/* Role Context Strip */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-200/80 dark:border-neutral-800 text-xs sm:text-sm">
          {activeRole === 'aprendiz' ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#007A33] dark:text-[#4ADE80]">
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>Rol Aprendiz</span>
              </span>
              <span aria-hidden="true" className="text-neutral-400">·</span>
              <label htmlFor="switch-aprendiz" className="sr-only">
                Cambiar aprendiz activo
              </label>
              <select
                id="switch-aprendiz"
                value={activeAprendizId}
                onChange={(e) => {
                  setActiveAprendizId(e.target.value);
                  setSelectedEntregaId(null);
                }}
                className="min-h-[36px] px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161D19] text-neutral-800 dark:text-neutral-200 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#007A33]"
              >
                {state.aprendices.map((apr) => (
                  <option key={apr.id} value={apr.id}>
                    {apr.nombre} ({apr.gaes})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-neutral-700 dark:text-neutral-300">
              <span className="font-semibold text-[#007A33] dark:text-[#4ADE80]">
                Rol Administrador único
              </span>
              <span aria-hidden="true">·</span>
              <span>{ADMIN_UNICO.nombre}</span>
              <span aria-hidden="true">·</span>
              <span className="text-neutral-500 dark:text-neutral-400">
                Supervisando {state.aprendices.length} aprendices
              </span>
            </div>
          )}

          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {SENA_FICHA_DEFAULT}
          </span>
        </div>

        {/* MAIN VIEW 1: CRONOGRAMA (Aprendiz) OR REVISIÓN ADMIN (Administrador) */}
        {activeTab === 'cronograma' && activeRole === 'administrador' && (
          <AdminReviewView
            aprendices={state.aprendices}
            entregas={state.entregas}
            competencias={COMPETENCIAS_TGO}
            notas={state.notas}
            multimedia={state.multimedia}
            onOpenEntregaForReview={setSelectedEntregaId}
          />
        )}

        {activeTab === 'cronograma' && activeRole === 'aprendiz' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Main Column: Timeline & Deliverables */}
            <div className="lg:col-span-8 space-y-5">
              {/* Program Header & Quick Stats */}
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#007A33] dark:text-[#4ADE80]">
                      {activeAprendiz?.nombre} · {activeAprendiz?.gaes}
                    </p>
                    <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 text-balance">
                      Cronograma de entregas finales
                    </h1>
                  </div>
                  <div className="flex items-center gap-4 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 tabular-nums">
                    <span>
                      <strong className="font-semibold text-neutral-900 dark:text-neutral-100">
                        {stats.pending}
                      </strong>{' '}
                      pendientes
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      <strong className="font-semibold text-[#007A33] dark:text-[#4ADE80]">
                        {stats.completed}
                      </strong>{' '}
                      de {stats.total} completadas
                    </span>
                  </div>
                </div>

                {/* Mobile & Desktop Horizontal Date Scroller */}
                <DateScroller
                  baseDate={baseDate}
                  selectedDateKey={selectedDateKey}
                  onSelectDateKey={setSelectedDateKey}
                  entregas={roleScopedEntregas}
                />

                {/* Search + Segmented Status & Competency Filter */}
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
                      placeholder="Buscar evidencia, RAP o competencia..."
                      className="w-full min-h-[44px] pl-10 pr-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161D19] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#007A33] dark:focus:ring-[#22C55E]"
                    />
                  </div>

                  <select
                    aria-label="Filtrar por competencia"
                    value={compFilter}
                    onChange={(e) => setCompFilter(e.target.value)}
                    className="min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161D19] text-sm text-neutral-700 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#007A33] dark:focus:ring-[#22C55E]"
                  >
                    <option value="todas">Todas las competencias</option>
                    {COMPETENCIAS_TGO.map((c) => (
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
                      { id: 'pendiente', label: 'Pendientes' },
                      { id: 'en_progreso', label: 'En progreso' },
                      { id: 'entregada', label: 'Entregadas' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStatusFilter(st.id)}
                      className={`flex-1 min-w-[84px] min-h-[38px] px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        statusFilter === st.id
                          ? 'bg-white dark:bg-[#161D19] text-neutral-900 dark:text-neutral-100 shadow-sm'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </section>

              {/* Deliverables List */}
              <section className="space-y-3" aria-label="Lista de entregas">
                {sortedAndFilteredEntregas.length === 0 ? (
                  <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 sm:p-12 text-center space-y-3">
                    <CalendarDays className="w-10 h-10 mx-auto text-neutral-300 dark:text-neutral-600" />
                    <div>
                      <p className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                        No hay entregas programadas con estos filtros
                      </p>
                      <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                        Limpia los filtros o programa una nueva entrega final para tu proyecto formativo.
                      </p>
                    </div>
                    <div className="flex items-center justify-center gap-2 pt-2">
                      {(selectedDateKey ||
                        statusFilter !== 'todas' ||
                        compFilter !== 'todas' ||
                        searchQuery) && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDateKey(null);
                            setStatusFilter('todas');
                            setCompFilter('todas');
                            setSearchQuery('');
                          }}
                          className="min-h-[44px] px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
                        >
                          Mostrar todas
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEntrega(null);
                          setIsFormOpen(true);
                        }}
                        className="min-h-[44px] px-4 rounded-xl bg-[#007A33] dark:bg-[#058F3E] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Programar entrega</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  sortedAndFilteredEntregas.map((entrega) => {
                    const notasEntrega = state.notas.filter(
                      (n) => n.entregaId === entrega.id
                    );
                    const mediaEntrega = state.multimedia.filter(
                      (m) => m.entregaId === entrega.id
                    );
                    const remindersEntrega = state.recordatorios.filter(
                      (r) => r.entregaId === entrega.id && r.activo && !r.reconocido
                    );

                    return (
                      <DeliveryCard
                        key={entrega.id}
                        entrega={entrega}
                        competencia={compMap.get(entrega.competenciaId)}
                        notesCount={notasEntrega.length}
                        mediaCount={mediaEntrega.length}
                        hasAudioOrVideo={mediaEntrega.some(
                          (m) => m.tipo === 'audio' || m.tipo === 'video'
                        )}
                        activeReminderCount={remindersEntrega.length}
                        onOpenDetail={setSelectedEntregaId}
                        onToggleComplete={handleToggleComplete}
                      />
                    );
                  })
                )}
              </section>
            </div>

            {/* Right Contextual Workspace Rail (Desktop) + Summary Below on Mobile */}
            <aside className="lg:col-span-4 space-y-5">
              {/* Next Urgent Deadline Card */}
              {stats.nextUpcoming && (
                <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="font-medium text-[#D97706] dark:text-[#FBBF24]">
                      Próxima entrega prioritaria
                    </span>
                    <span className="font-mono">
                      {stats.nextUpcoming.rapCodigo}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100 leading-snug">
                    {stats.nextUpcoming.titulo}
                  </h2>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 tabular-nums">
                    {
                      formatRelativeDeadline(
                        stats.nextUpcoming.fechaEntregaISO,
                        stats.nextUpcoming.estado
                      ).label
                    }{' '}
                    · {formatFullDateTime(stats.nextUpcoming.fechaEntregaISO)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedEntregaId(stats.nextUpcoming!.id)}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#EEF4F0] dark:bg-[#007A33]/20 hover:bg-[#E1EDE5] dark:hover:bg-[#007A33]/30 text-[#005C26] dark:text-[#4ADE80] text-sm font-medium transition-colors cursor-pointer"
                  >
                    Abrir checklist y multimedia
                  </button>
                </div>
              )}

              {/* Pinned Key Notes Rail */}
              <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 inline-flex items-center gap-2">
                    <Pin className="w-4 h-4 text-[#007A33] dark:text-[#4ADE80]" />
                    <span>Notas clave fijadas</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('notas')}
                    className="text-xs font-medium text-[#007A33] dark:text-[#4ADE80] hover:underline cursor-pointer min-h-[32px] px-1"
                  >
                    Ver todas
                  </button>
                </div>

                {pinnedNotes.length === 0 ? (
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Fija notas importantes desde cualquier entrega para tenerlas a mano aquí.
                  </p>
                ) : (
                  <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {pinnedNotes.map((n) => (
                      <div key={n.id} className="py-2.5 first:pt-0 last:pb-0">
                        <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                          {n.titulo}
                        </p>
                        <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5 line-clamp-2">
                          {n.contenido}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dynamic Multimedia Highlights */}
              <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 inline-flex items-center gap-2">
                    <Film className="w-4 h-4 text-[#007A33] dark:text-[#4ADE80]" />
                    <span>Multimedia reciente</span>
                  </h2>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                    {state.multimedia.length} recursos
                  </span>
                </div>

                <div className="space-y-2.5">
                  {recentMedia.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        if (m.tipo === 'imagen' || m.tipo === 'video') {
                          setPreviewMultimedia(m);
                        } else {
                          setSelectedEntregaId(m.entregaId);
                        }
                      }}
                      className="w-full p-2.5 rounded-xl border border-neutral-100 dark:border-neutral-800 hover:border-neutral-200 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 text-left flex items-center gap-3 transition-colors cursor-pointer min-h-[56px]"
                    >
                      {m.tipo === 'imagen' ? (
                        <img
                          src={m.url}
                          alt={m.titulo}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-lg object-cover shrink-0 bg-neutral-100 dark:bg-neutral-800"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-[#EEF4F0] dark:bg-[#007A33]/20 text-[#007A33] dark:text-[#4ADE80] flex items-center justify-center shrink-0">
                          {m.tipo === 'video' ? (
                            <Film className="w-5 h-5" />
                          ) : (
                            <Mic className="w-5 h-5" />
                          )}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 capitalize">
                          {m.tipo}
                          {m.duracion ? ` · ${m.duracion}` : ''}
                        </p>
                        <p className="text-xs sm:text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate">
                          {m.titulo}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quiet Prototype Reset Control */}
              <div className="pt-1 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 px-1">
                <span>Guardado automático local</span>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="inline-flex items-center gap-1 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer min-h-[36px] px-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restablecer ejemplo</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'competencias' && (
          <CompetenciesView
            competencias={COMPETENCIAS_TGO}
            entregas={roleScopedEntregas}
            onFilterByCompetencia={(compId) => {
              setCompFilter(compId);
              setSelectedDateKey(null);
              setStatusFilter('todas');
              setActiveTab('cronograma');
            }}
            onNewDeliveryForCompetencia={(compId) => {
              if (activeRole === 'administrador') {
                setActiveTab('cronograma');
                return;
              }
              setEditingEntrega(null);
              setDefaultFormCompId(compId);
              setIsFormOpen(true);
            }}
          />
        )}

        {activeTab === 'notas' && (
          <NotesHubView
            notas={state.notas}
            competencias={COMPETENCIAS_TGO}
            entregas={roleScopedEntregas}
            onAddNota={handleAddNota}
            onTogglePinNota={handleTogglePinNota}
            onDeleteNota={handleDeleteNota}
            onOpenEntrega={(id) => setSelectedEntregaId(id)}
          />
        )}

        {activeTab === 'recordatorios' && (
          <RemindersView
            recordatorios={roleScopedRecordatorios}
            entregas={roleScopedEntregas}
            competencias={COMPETENCIAS_TGO}
            onToggleRecordatorio={handleToggleRecordatorio}
            onAcknowledgeRecordatorio={handleAcknowledgeRecordatorio}
            onSnoozeRecordatorio={handleSnoozeRecordatorio}
            onOpenEntrega={(id) => setSelectedEntregaId(id)}
            onTestReminder={handleTestReminder}
          />
        )}
      </main>

      {/* Mobile Bottom Thumb-Zone Navigation */}
      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeReminderCount={activeReminderCount}
        userRole={activeRole}
      />

      {/* Interactive Delivery Detail Bottom Sheet / Drawer */}
      <DeliveryDetailSheet
        entrega={selectedEntrega}
        competencia={
          selectedEntrega ? compMap.get(selectedEntrega.competenciaId) : undefined
        }
        notas={state.notas.filter((n) => n.entregaId === selectedEntrega?.id)}
        multimedia={state.multimedia.filter(
          (m) => m.entregaId === selectedEntrega?.id
        )}
        recordatorios={state.recordatorios.filter(
          (r) => r.entregaId === selectedEntrega?.id
        )}
        onClose={() => setSelectedEntregaId(null)}
        onEditEntrega={(ent) => {
          setEditingEntrega(ent);
          setSelectedEntregaId(null);
          setIsFormOpen(true);
        }}
        onDeleteEntrega={handleDeleteEntrega}
        onChangeEstado={handleChangeEstado}
        onToggleChecklistItem={handleToggleChecklistItem}
        onAddChecklistItem={handleAddChecklistItem}
        onAddNota={handleAddNota}
        onTogglePinNota={handleTogglePinNota}
        onDeleteNota={handleDeleteNota}
        onAddMultimedia={handleAddMultimedia}
        onDeleteMultimedia={handleDeleteMultimedia}
        onOpenMultimediaPreview={setPreviewMultimedia}
        onAddRecordatorio={handleAddRecordatorio}
        onToggleRecordatorio={handleToggleRecordatorio}
        onDeleteRecordatorio={handleDeleteRecordatorio}
        onTestReminder={handleTestReminder}
        userRole={activeRole}
        aprendizLabel={
          selectedEntrega
            ? (() => {
                const a = aprendizMap.get(selectedEntrega.aprendizId);
                return a ? `${a.nombre} · ${a.gaes}` : undefined;
              })()
            : undefined
        }
        onSubmitAdminReview={handleSubmitAdminReview}
      />

      {/* Create / Edit Delivery Modal */}
      <DeliveryFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        competencias={COMPETENCIAS_TGO}
        initialEntrega={editingEntrega}
        defaultCompetenciaId={defaultFormCompId}
        activeAprendizId={activeAprendizId}
        onSave={handleSaveEntrega}
      />

      {/* Image & Interactive Video Capsule Viewer Modal */}
      <MultimediaModal
        item={previewMultimedia}
        onClose={() => setPreviewMultimedia(null)}
      />
    </div>
  );
}

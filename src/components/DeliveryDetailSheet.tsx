import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BellRing,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Edit3,
  ExternalLink,
  FileImage,
  Film,
  Link2,
  Mic,
  Pause,
  Pin,
  Play,
  Plus,
  Square,
  StickyNote,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import {
  Competencia,
  EntregaEstado,
  EntregaFinal,
  MultimediaItem,
  MultimediaTipo,
  NotaCategoria,
  NotaClave,
  Recordatorio,
  RevisionEstado,
  UserRole,
} from '../types/academic';
import { formatFullDateTime, formatRelativeDeadline } from '../utils/dateHelpers';
import {
  createSampleChimeWavUrl,
  playReminderTone,
  speakSpanishText,
  stopSpanishSpeech,
} from '../utils/audioHelpers';

type DetailSubTab = 'resumen' | 'notas' | 'multimedia' | 'recordatorios';

interface DeliveryDetailSheetProps {
  entrega: EntregaFinal | null;
  competencia?: Competencia;
  notas: NotaClave[];
  multimedia: MultimediaItem[];
  recordatorios: Recordatorio[];
  onClose: () => void;
  onEditEntrega: (entrega: EntregaFinal) => void;
  onDeleteEntrega: (id: string) => void;
  onChangeEstado: (id: string, estado: EntregaEstado) => void;
  onToggleChecklistItem: (entregaId: string, itemId: string) => void;
  onAddChecklistItem: (entregaId: string, text: string) => void;
  onAddNota: (nota: Omit<NotaClave, 'id' | 'creadaEnISO'>) => void;
  onTogglePinNota: (notaId: string) => void;
  onDeleteNota: (notaId: string) => void;
  onAddMultimedia: (item: Omit<MultimediaItem, 'id' | 'creadoEnISO'>) => void;
  onDeleteMultimedia: (id: string) => void;
  onOpenMultimediaPreview: (item: MultimediaItem) => void;
  onAddRecordatorio: (rec: Omit<Recordatorio, 'id'>) => void;
  onToggleRecordatorio: (id: string) => void;
  onDeleteRecordatorio: (id: string) => void;
  onTestReminder: (entrega: EntregaFinal, notaAlerta?: string) => void;
  userRole?: UserRole;
  aprendizLabel?: string;
  onSubmitAdminReview?: (
    entregaId: string,
    revisionEstado: RevisionEstado,
    comentarioAdmin: string
  ) => void;
}

export function DeliveryDetailSheet({
  entrega,
  competencia,
  notas,
  multimedia,
  recordatorios,
  onClose,
  onEditEntrega,
  onDeleteEntrega,
  onChangeEstado,
  onToggleChecklistItem,
  onAddChecklistItem,
  onAddNota,
  onTogglePinNota,
  onDeleteNota,
  onAddMultimedia,
  onDeleteMultimedia,
  onOpenMultimediaPreview,
  onAddRecordatorio,
  onToggleRecordatorio,
  onDeleteRecordatorio,
  onTestReminder,
  userRole = 'aprendiz',
  aprendizLabel,
  onSubmitAdminReview,
}: DeliveryDetailSheetProps) {
  const [subTab, setSubTab] = useState<DetailSubTab>('resumen');
  const [newCheckText, setNewCheckText] = useState('');
  const [checklistHint, setChecklistHint] = useState<string | null>(null);
  const checklistInputRef = useRef<HTMLInputElement | null>(null);

  // Admin review draft state
  const [reviewDraftStatus, setReviewDraftStatus] = useState<RevisionEstado>('en_revision');
  const [reviewDraftComment, setReviewDraftComment] = useState('');

  // Key note form state
  const [notaTitulo, setNotaTitulo] = useState('');
  const [notaContenido, setNotaContenido] = useState('');
  const [notaCategoria, setNotaCategoria] = useState<NotaCategoria>('criterio');

  // Audio playback & voice recording state
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [sampleWavUrl, setSampleWavUrl] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordError, setRecordError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Link/media attach form
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkType, setLinkType] = useState<MultimediaTipo>('documento');

  // Reminder form
  const [remOffsetDays, setRemOffsetDays] = useState<number>(1);
  const [remNota, setRemNota] = useState('');

  useEffect(() => {
    setSubTab('resumen');
    setChecklistHint(null);
    setNewCheckText('');
    setRecordError(null);
    if (entrega) {
      setReviewDraftStatus(entrega.revisionEstado);
      setReviewDraftComment(entrega.comentarioAdmin ?? '');
    }
    stopSpanishSpeech();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setPlayingAudioId(null);
  }, [entrega?.id, entrega?.revisionEstado, entrega?.comentarioAdmin]);

  useEffect(() => {
    const url = createSampleChimeWavUrl(2.5);
    setSampleWavUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      stopSpanishSpeech();
    };
  }, []);

  useEffect(() => {
    if (!isRecording) {
      setRecordingSeconds(0);
      return;
    }
    const id = window.setInterval(() => {
      setRecordingSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  if (!entrega) return null;

  const deadline = formatRelativeDeadline(entrega.fechaEntregaISO, entrega.estado);

  const handlePlayAudio = (item: MultimediaItem) => {
    if (playingAudioId === item.id) {
      stopSpanishSpeech();
      audioRef.current?.pause();
      setPlayingAudioId(null);
      return;
    }

    stopSpanishSpeech();
    if (audioRef.current) {
      audioRef.current.pause();
    }

    setPlayingAudioId(item.id);

    if (item.url.startsWith('speech://')) {
      const spoken = speakSpanishText(
        item.transcripcion || item.descripcion || item.titulo,
        () => setPlayingAudioId(null)
      );
      if (!spoken && sampleWavUrl) {
        const audio = new Audio(sampleWavUrl);
        audioRef.current = audio;
        audio.onended = () => setPlayingAudioId(null);
        audio.play().catch(() => setPlayingAudioId(null));
      }
    } else {
      const audio = new Audio(item.url);
      audioRef.current = audio;
      audio.onended = () => setPlayingAudioId(null);
      audio.play().catch(() => setPlayingAudioId(null));
    }
  };

  const handleToggleRecording = async () => {
    setRecordError(null);
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setRecordError('Tu navegador no permite grabar audio directamente; puedes subir un archivo.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = reader.result as string;
          const mins = Math.floor(recordingSeconds / 60);
          const secs = String(recordingSeconds % 60).padStart(2, '0');
          onAddMultimedia({
            entregaId: entrega.id,
            tipo: 'audio',
            titulo: `Nota de voz (${new Date().toLocaleTimeString('es-CO', {
              hour: '2-digit',
              minute: '2-digit',
            })})`,
            descripcion: 'Grabación rápida de repaso o indicaciones del aprendiz.',
            url: dataUrl,
            duracion: `${mins}:${secs}`,
            subidoPorUsuario: true,
          });
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setRecordError(
        'No se otorgó permiso de micrófono. Puedes adjuntar un audio o imagen desde tu dispositivo.'
      );
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      let tipo: MultimediaTipo = 'documento';
      if (file.type.startsWith('image/')) tipo = 'imagen';
      else if (file.type.startsWith('audio/')) tipo = 'audio';
      else if (file.type.startsWith('video/')) tipo = 'video';

      onAddMultimedia({
        entregaId: entrega.id,
        tipo,
        titulo: file.name,
        descripcion: `Archivo adjunto (${Math.max(1, Math.round(file.size / 1024))} KB)`,
        url,
        subidoPorUsuario: true,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkTitle.trim() || !linkUrl.trim()) return;
    onAddMultimedia({
      entregaId: entrega.id,
      tipo: linkType,
      titulo: linkTitle.trim(),
      descripcion: 'Enlace externo de apoyo académico o plantilla.',
      url: linkUrl.trim(),
      subidoPorUsuario: true,
    });
    setLinkTitle('');
    setLinkUrl('');
    setShowLinkForm(false);
  };

  const handleCreateNota = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notaTitulo.trim() || !notaContenido.trim()) return;
    onAddNota({
      entregaId: entrega.id,
      competenciaId: entrega.competenciaId,
      categoria: notaCategoria,
      titulo: notaTitulo.trim(),
      contenido: notaContenido.trim(),
      fijada: false,
    });
    setNotaTitulo('');
    setNotaContenido('');
  };

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    const due = new Date(entrega.fechaEntregaISO);
    const trigger = new Date(due);
    trigger.setDate(due.getDate() - remOffsetDays);
    if (trigger.getTime() < Date.now()) {
      trigger.setTime(Date.now() + 3600 * 1000);
    }
    const labelMap: Record<number, string> = {
      0: 'El mismo día · 8:00 a. m.',
      1: '1 día antes',
      3: '3 días antes',
      7: '1 semana antes',
    };
    onAddRecordatorio({
      entregaId: entrega.id,
      etiquetaAnticipacion: labelMap[remOffsetDays] || `${remOffsetDays} días antes`,
      dispararEnISO: trigger.toISOString(),
      activo: true,
      reconocido: false,
      notaAlerta: remNota.trim() || `Preparar entrega final: ${entrega.titulo}`,
    });
    setRemNota('');
  };

  const tabLabels: { id: DetailSubTab; label: string; count?: number }[] = [
    { id: 'resumen', label: 'Resumen' },
    { id: 'notas', label: 'Notas', count: notas.length },
    { id: 'multimedia', label: 'Multimedia', count: multimedia.length },
    { id: 'recordatorios', label: 'Alertas', count: recordatorios.filter((r) => r.activo).length },
  ];

  const categoryLabel = (cat: NotaCategoria) => {
    switch (cat) {
      case 'criterio':
        return 'Criterio de evaluación';
      case 'instructor':
        return 'Tip del instructor';
      case 'concepto':
        return 'Concepto clave';
      case 'checklist':
        return 'Checklist';
    }
  };

  const inputFieldClass =
    'min-h-[44px] px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#101613] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#007A33] dark:focus:ring-[#22C55E]';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end md:items-center md:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full md:w-[540px] lg:w-[580px] h-[90dvh] md:h-full bg-white dark:bg-[#161D19] border-l border-transparent dark:border-neutral-800 rounded-t-3xl md:rounded-none md:rounded-l-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Handle */}
        <div className="md:hidden w-10 h-1.5 bg-neutral-300 dark:bg-neutral-700 rounded-full mx-auto mt-3 mb-1 shrink-0" />

        {/* Header */}
        <div className="px-5 pt-3 pb-4 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {aprendizLabel && (
                  <>
                    <span className="font-semibold text-[#007A33] dark:text-[#4ADE80]">
                      {aprendizLabel}
                    </span>{' '}
                    ·{' '}
                  </>
                )}
                <span className="font-medium text-neutral-700 dark:text-neutral-200">
                  {competencia?.nombreCorto}
                </span>{' '}
                · <span className="font-mono">{entrega.rapCodigo}</span> ·{' '}
                <span>{entrega.evidenciaTipo}</span>
              </p>
              <h2
                id="detail-sheet-title"
                className="mt-1 text-lg sm:text-xl font-bold text-neutral-900 dark:text-neutral-100 leading-snug"
              >
                {entrega.titulo}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel de entrega"
              className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sub-Tab Navigation */}
          <div className="mt-4 grid grid-cols-4 gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-xl">
            {tabLabels.map((t) => {
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id)}
                  className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#161D19] text-neutral-900 dark:text-neutral-100 shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                >
                  {t.label}
                  {t.count !== undefined && t.count > 0 ? ` (${t.count})` : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* TAB 1: RESUMEN Y CHECKLIST */}
          {subTab === 'resumen' && (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="inline-flex items-center gap-1.5 font-medium text-neutral-800 dark:text-neutral-200 tabular-nums">
                    <Clock className="w-4 h-4 text-[#007A33] dark:text-[#4ADE80]" />
                    {deadline.label} · {formatFullDateTime(entrega.fechaEntregaISO)}
                  </span>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">
                    {competencia?.instructor} · Ficha {entrega.ficha}
                  </span>
                </div>

                <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  {entrega.descripcion}
                </p>

                {/* Status Segmented Selector */}
                <div className="pt-1">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-2">
                    Estado de avance
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'pendiente', label: 'Pendiente' },
                        { id: 'en_progreso', label: 'En progreso' },
                        { id: 'entregada', label: 'Entregada' },
                      ] as const
                    ).map((st) => {
                      const active = entrega.estado === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => onChangeEstado(entrega.id, st.id)}
                          className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#007A33] dark:bg-[#058F3E] border-[#007A33] dark:border-[#058F3E] text-white'
                              : 'bg-white dark:bg-[#101613] border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/70'
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Admin Review Controls or Apprentice Review Readout */}
                {userRole === 'administrador' && onSubmitAdminReview && (
                  <div className="mt-4 p-4 rounded-2xl bg-neutral-50 dark:bg-[#101613] border border-neutral-200 dark:border-neutral-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        Dictamen del administrador único
                      </p>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">
                        Revisión oficial
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'en_revision', label: 'En revisión' },
                          { id: 'aprobada', label: 'Aprobada' },
                          { id: 'ajustes', label: 'Con ajustes' },
                        ] as const
                      ).map((opt) => {
                        const active = reviewDraftStatus === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setReviewDraftStatus(opt.id)}
                            className={`min-h-[40px] px-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                              active
                                ? opt.id === 'aprobada'
                                  ? 'bg-[#007A33] border-[#007A33] text-white'
                                  : opt.id === 'ajustes'
                                    ? 'bg-[#DC2626] border-[#DC2626] text-white'
                                    : 'bg-[#D97706] border-[#D97706] text-white'
                                : 'bg-white dark:bg-[#161D19] border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    <textarea
                      rows={2}
                      value={reviewDraftComment}
                      onChange={(e) => setReviewDraftComment(e.target.value)}
                      placeholder="Escribe observaciones de revisión para el aprendiz..."
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#161D19] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                    />

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          onSubmitAdminReview(
                            entrega.id,
                            reviewDraftStatus,
                            reviewDraftComment.trim()
                          )
                        }
                        className="min-h-[44px] px-4 rounded-xl bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-white text-white dark:text-neutral-900 text-sm font-medium cursor-pointer"
                      >
                        Guardar revisión
                      </button>
                    </div>
                  </div>
                )}

                {userRole === 'aprendiz' &&
                  (entrega.revisionEstado !== 'sin_revisar' ||
                    entrega.comentarioAdmin) && (
                    <div className="mt-4 p-4 rounded-2xl bg-[#EEF4F0] dark:bg-[#007A33]/15 border border-[#007A33]/20 dark:border-[#22C55E]/30 space-y-1.5">
                      <p className="text-xs font-semibold text-[#005C26] dark:text-[#4ADE80]">
                        Revisión del administrador ·{' '}
                        {entrega.revisionEstado === 'aprobada'
                          ? 'Aprobada'
                          : entrega.revisionEstado === 'ajustes'
                            ? 'Requiere ajustes'
                            : 'En revisión'}
                      </p>
                      {entrega.comentarioAdmin && (
                        <p className="text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed">
                          “{entrega.comentarioAdmin}”
                        </p>
                      )}
                    </div>
                  )}
              </div>

              {/* Checklist de Criterios */}
              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    Criterios de verificación
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                    {entrega.checklist.filter((c) => c.done).length} de{' '}
                    {entrega.checklist.length}
                  </span>
                </div>

                <div className="divide-y divide-neutral-100 dark:divide-neutral-800 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
                  {entrega.checklist.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleChecklistItem(entrega.id, item.id)}
                      className="w-full min-h-[48px] px-4 py-2.5 flex items-center gap-3 text-left bg-white dark:bg-[#101613] hover:bg-neutral-50 dark:hover:bg-neutral-800/70 transition-colors cursor-pointer"
                    >
                      {item.done ? (
                        <CheckCircle2 className="w-5 h-5 text-[#007A33] dark:text-[#4ADE80] shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-neutral-400 dark:text-neutral-500 shrink-0" />
                      )}
                      <span
                        className={`text-sm ${
                          item.done
                            ? 'line-through text-neutral-400 dark:text-neutral-500'
                            : 'text-neutral-800 dark:text-neutral-200'
                        }`}
                      >
                        {item.text}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={checklistInputRef}
                    type="text"
                    value={newCheckText}
                    onChange={(e) => {
                      setNewCheckText(e.target.value);
                      if (checklistHint) setChecklistHint(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const trimmed = newCheckText.trim();
                        if (!trimmed) {
                          setChecklistHint('Escribe el criterio en este campo para añadirlo.');
                          return;
                        }
                        onAddChecklistItem(entrega.id, trimmed);
                        setNewCheckText('');
                        setChecklistHint(null);
                      }
                    }}
                    placeholder="Agregar nuevo criterio al checklist..."
                    className={`flex-1 ${inputFieldClass} ${
                      checklistHint
                        ? 'border-[#D97706] dark:border-[#FBBF24] ring-2 ring-[#D97706]/25'
                        : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newCheckText.trim();
                      if (!trimmed) {
                        setChecklistHint('Escribe el criterio en el campo de la izquierda para añadirlo.');
                        checklistInputRef.current?.focus();
                        return;
                      }
                      onAddChecklistItem(entrega.id, trimmed);
                      setNewCheckText('');
                      setChecklistHint(null);
                      checklistInputRef.current?.focus();
                    }}
                    className="min-h-[44px] px-4 rounded-xl bg-[#007A33] hover:bg-[#006128] dark:bg-[#058F3E] dark:hover:bg-[#007A33] active:scale-[0.98] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Añadir</span>
                  </button>
                </div>
                {checklistHint && (
                  <p className="text-xs text-[#D97706] dark:text-[#FBBF24]">
                    {checklistHint}
                  </p>
                )}
              </div>

              {/* Edit / Delete Actions */}
              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onEditEntrega(entrega)}
                  className="min-h-[44px] px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Editar entrega</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteEntrega(entrega.id);
                    onClose();
                  }}
                  className="min-h-[44px] px-4 rounded-xl border border-neutral-200 dark:border-neutral-800 text-sm font-medium text-[#DC2626] dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Eliminar</span>
                </button>
              </div>
            </>
          )}

          {/* TAB 2: NOTAS CLAVE */}
          {subTab === 'notas' && (
            <div className="space-y-5">
              <form
                onSubmit={handleCreateNota}
                className="p-4 rounded-2xl bg-neutral-50 dark:bg-[#101613] border border-neutral-200 dark:border-neutral-800 space-y-3"
              >
                <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Nueva nota clave para esta entrega
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={notaTitulo}
                    onChange={(e) => setNotaTitulo(e.target.value)}
                    placeholder="Título breve de la nota..."
                    className={inputFieldClass}
                  />
                  <select
                    value={notaCategoria}
                    onChange={(e) => setNotaCategoria(e.target.value as NotaCategoria)}
                    className={inputFieldClass}
                  >
                    <option value="criterio">Criterio de evaluación</option>
                    <option value="instructor">Tip del instructor</option>
                    <option value="concepto">Concepto clave</option>
                    <option value="checklist">Recordatorio de formato</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  required
                  value={notaContenido}
                  onChange={(e) => setNotaContenido(e.target.value)}
                  placeholder="Escribe puntos clave de la rúbrica, recomendaciones de sustentación o fórmulas..."
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#161D19] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#007A33] dark:focus:ring-[#22C55E]"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="min-h-[44px] px-4 rounded-xl bg-[#007A33] hover:bg-[#006128] dark:bg-[#058F3E] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Guardar nota</span>
                  </button>
                </div>
              </form>

              {notas.length === 0 ? (
                <div className="py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
                  <StickyNote className="w-8 h-8 mx-auto mb-2 text-neutral-300 dark:text-neutral-600" />
                  Aún no hay notas clave vinculadas a esta entrega.
                </div>
              ) : (
                <div className="space-y-3">
                  {notas.map((nota) => (
                    <div
                      key={nota.id}
                      className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#101613] space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            {categoryLabel(nota.categoria)}
                            {nota.fijada ? ' · Fijada' : ''}
                          </p>
                          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mt-0.5">
                            {nota.titulo}
                          </h4>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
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
                      <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                        {nota.contenido}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MULTIMEDIA DINÁMICO */}
          {subTab === 'multimedia' && (
            <div className="space-y-5">
              {/* Quick Mobile Capture / Upload Toolbar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleRecording}
                  className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    isRecording
                      ? 'bg-[#DC2626] border-[#DC2626] text-white'
                      : 'bg-white dark:bg-[#101613] border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="w-4 h-4 fill-current" />
                      <span className="tabular-nums">
                        Detener ({recordingSeconds}s)
                      </span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4 text-[#007A33] dark:text-[#4ADE80]" />
                      <span>Grabar voz</span>
                    </>
                  )}
                </button>

                <label className="min-h-[48px] px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#101613] hover:bg-neutral-50 dark:hover:bg-neutral-800 text-sm font-medium text-neutral-800 dark:text-neutral-200 inline-flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#007A33] dark:text-[#4ADE80]" />
                  <span>Subir archivo</span>
                  <input
                    type="file"
                    accept="image/*,audio/*,video/*"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setShowLinkForm((s) => !s)}
                  className="min-h-[48px] px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#101613] hover:bg-neutral-50 dark:hover:bg-neutral-800 text-sm font-medium text-neutral-800 dark:text-neutral-200 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Link2 className="w-4 h-4 text-[#007A33] dark:text-[#4ADE80]" />
                  <span>Enlace externo</span>
                </button>
              </div>

              {recordError && (
                <p className="text-xs text-[#DC2626] dark:text-[#F87171] bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl px-3 py-2">
                  {recordError}
                </p>
              )}

              {showLinkForm && (
                <form
                  onSubmit={handleAddLinkSubmit}
                  className="p-4 rounded-2xl bg-neutral-50 dark:bg-[#101613] border border-neutral-200 dark:border-neutral-800 space-y-3"
                >
                  <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    Vincular recurso o plantilla externa
                  </p>
                  <input
                    type="text"
                    required
                    value={linkTitle}
                    onChange={(e) => setLinkTitle(e.target.value)}
                    placeholder="Ej. Plantilla Canvas en Drive o Video tutorial"
                    className={`w-full ${inputFieldClass}`}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="url"
                      required
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://..."
                      className={`sm:col-span-2 ${inputFieldClass}`}
                    />
                    <select
                      value={linkType}
                      onChange={(e) => setLinkType(e.target.value as MultimediaTipo)}
                      className={inputFieldClass}
                    >
                      <option value="documento">Documento / Link</option>
                      <option value="video">Video</option>
                      <option value="imagen">Imagen</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowLinkForm(false)}
                      className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-neutral-600 dark:text-neutral-400 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="min-h-[40px] px-4 rounded-xl bg-[#007A33] dark:bg-[#058F3E] text-white text-xs font-medium cursor-pointer"
                    >
                      Agregar recurso
                    </button>
                  </div>
                </form>
              )}

              {/* Multimedia List */}
              {multimedia.length === 0 ? (
                <div className="py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
                  <Film className="w-8 h-8 mx-auto mb-2 text-neutral-300 dark:text-neutral-600" />
                  Graba notas de voz o adjunta infografías y cápsulas para estudiar esta entrega.
                </div>
              ) : (
                <div className="space-y-3">
                  {multimedia.map((item) => {
                    const isAudioPlaying = playingAudioId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#101613] overflow-hidden"
                      >
                        {item.tipo === 'imagen' && (
                          <button
                            type="button"
                            onClick={() => onOpenMultimediaPreview(item)}
                            className="w-full text-left group cursor-pointer"
                          >
                            <div className="h-44 bg-neutral-100 dark:bg-neutral-900 overflow-hidden relative">
                              <img
                                src={item.url}
                                alt={item.titulo}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                              />
                              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/75 via-black/30 to-transparent text-white flex items-center justify-between">
                                <span className="text-xs font-medium inline-flex items-center gap-1.5">
                                  <FileImage className="w-3.5 h-3.5" />
                                  Tocar para ampliar
                                </span>
                              </div>
                            </div>
                          </button>
                        )}

                        <div className="p-4 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs text-neutral-500 dark:text-neutral-400 capitalize">
                                {item.tipo}
                                {item.duracion ? ` · ${item.duracion}` : ''}
                                {item.subidoPorUsuario ? ' · Adjunto tuyo' : ''}
                              </p>
                              <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mt-0.5">
                                {item.titulo}
                              </h4>
                            </div>
                            <button
                              type="button"
                              onClick={() => onDeleteMultimedia(item.id)}
                              aria-label="Eliminar recurso multimedia"
                              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-neutral-400 hover:text-[#DC2626] dark:hover:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                            {item.descripcion}
                          </p>

                          {item.tipo === 'audio' && (
                            <div className="pt-1 space-y-2">
                              <button
                                type="button"
                                onClick={() => handlePlayAudio(item)}
                                className={`w-full min-h-[44px] px-4 rounded-xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer ${
                                  isAudioPlaying
                                    ? 'bg-[#007A33] dark:bg-[#058F3E] text-white'
                                    : 'bg-[#EEF4F0] dark:bg-[#007A33]/20 text-[#005C26] dark:text-[#4ADE80] hover:bg-[#E1EDE5] dark:hover:bg-[#007A33]/30'
                                }`}
                              >
                                <span className="inline-flex items-center gap-2">
                                  {isAudioPlaying ? (
                                    <Pause className="w-4 h-4" />
                                  ) : (
                                    <Play className="w-4 h-4" />
                                  )}
                                  <span>
                                    {isAudioPlaying
                                      ? 'Reproduciendo nota...'
                                      : 'Reproducir audio'}
                                  </span>
                                </span>
                                <Volume2 className="w-4 h-4 opacity-80" />
                              </button>
                              {item.transcripcion && (
                                <p className="text-xs text-neutral-600 dark:text-neutral-300 bg-neutral-50 dark:bg-[#161D19] rounded-xl p-3 border border-neutral-100 dark:border-neutral-800">
                                  “{item.transcripcion}”
                                </p>
                              )}
                            </div>
                          )}

                          {item.tipo === 'video' && (
                            <button
                              type="button"
                              onClick={() => onOpenMultimediaPreview(item)}
                              className="w-full min-h-[44px] px-4 rounded-xl bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-white text-white dark:text-neutral-900 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Play className="w-4 h-4" />
                              <span>Abrir cápsula interactiva</span>
                            </button>
                          )}

                          {item.tipo === 'documento' && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full min-h-[44px] px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-sm font-medium inline-flex items-center justify-center gap-2"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span>Abrir recurso externo</span>
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: RECORDATORIOS */}
          {subTab === 'recordatorios' && (
            <div className="space-y-5">
              <form
                onSubmit={handleCreateReminder}
                className="p-4 rounded-2xl bg-neutral-50 dark:bg-[#101613] border border-neutral-200 dark:border-neutral-800 space-y-3"
              >
                <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Programar nuevo recordatorio
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { days: 0, label: 'Mismo día' },
                    { days: 1, label: '1 día antes' },
                    { days: 3, label: '3 días antes' },
                    { days: 7, label: '1 semana antes' },
                  ].map((opt) => (
                    <button
                      key={opt.days}
                      type="button"
                      onClick={() => setRemOffsetDays(opt.days)}
                      className={`min-h-[44px] px-2 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                        remOffsetDays === opt.days
                          ? 'bg-[#007A33] dark:bg-[#058F3E] border-[#007A33] dark:border-[#058F3E] text-white'
                          : 'bg-white dark:bg-[#161D19] border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={remNota}
                  onChange={(e) => setRemNota(e.target.value)}
                  placeholder="Mensaje de recordatorio (ej. Subir anexo firmado a Zajuna)..."
                  className={`w-full ${inputFieldClass}`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playReminderTone();
                      onTestReminder(
                        entrega,
                        remNota.trim() || 'Prueba de alerta para tu entrega final SENA.'
                      );
                    }}
                    className="min-h-[44px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#161D19] hover:bg-neutral-50 dark:hover:bg-neutral-800 text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <BellRing className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24]" />
                    <span>Probar alerta</span>
                  </button>

                  <button
                    type="submit"
                    className="min-h-[44px] px-4 rounded-xl bg-[#007A33] hover:bg-[#006128] dark:bg-[#058F3E] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Agregar alerta</span>
                  </button>
                </div>
              </form>

              {recordatorios.length === 0 ? (
                <div className="py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
                  <Bell className="w-8 h-8 mx-auto mb-2 text-neutral-300 dark:text-neutral-600" />
                  Sin recordatorios programados para esta entrega.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recordatorios.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#101613] flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 tabular-nums">
                          {rec.etiquetaAnticipacion} ·{' '}
                          {formatFullDateTime(rec.dispararEnISO)}
                        </p>
                        <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 mt-1">
                          {rec.notaAlerta || 'Recordatorio de entrega programada'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleRecordatorio(rec.id)}
                          className={`min-h-[40px] px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${
                            rec.activo
                              ? 'bg-[#EEF4F0] dark:bg-[#007A33]/20 text-[#005C26] dark:text-[#4ADE80]'
                              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400'
                          }`}
                        >
                          {rec.activo ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Activo</span>
                            </>
                          ) : (
                            <span>Pausado</span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRecordatorio(rec.id)}
                          aria-label="Eliminar recordatorio"
                          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-neutral-400 hover:text-[#DC2626] dark:hover:text-[#F87171] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

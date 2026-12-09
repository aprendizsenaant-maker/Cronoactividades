import { useEffect, useState } from 'react';
import { FileText, Pause, Play, RotateCcw, X } from 'lucide-react';
import { MultimediaItem } from '../types/academic';

interface MultimediaModalProps {
  item: MultimediaItem | null;
  onClose: () => void;
}

export function MultimediaModal({ item, onClose }: MultimediaModalProps) {
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isPlayingCapsule, setIsPlayingCapsule] = useState(false);
  const [capsuleProgress, setCapsuleProgress] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setActiveChapterIdx(0);
    setIsPlayingCapsule(false);
    setCapsuleProgress(0);
    setImgError(false);
  }, [item?.id]);

  useEffect(() => {
    if (!item || item.tipo !== 'video' || !item.url.startsWith('capsule://') || !isPlayingCapsule) {
      return;
    }
    const timer = window.setInterval(() => {
      setCapsuleProgress((prev) => {
        if (prev >= 100) {
          setIsPlayingCapsule(false);
          return 100;
        }
        const next = prev + 2;
        const chapters = item.capitulos || [];
        if (chapters.length > 0) {
          const idx = Math.min(
            chapters.length - 1,
            Math.floor((next / 100) * chapters.length)
          );
          setActiveChapterIdx(idx);
        }
        return next;
      });
    }, 220);

    return () => window.clearInterval(timer);
  }, [isPlayingCapsule, item]);

  if (!item) return null;

  const isCapsule = item.tipo === 'video' && item.url.startsWith('capsule://');
  const chapters = item.capitulos || [];
  const currentChapter = chapters[activeChapterIdx];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="multimedia-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl bg-white dark:bg-[#161D19] rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-xl border border-transparent dark:border-neutral-800 max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 bg-neutral-300 dark:bg-neutral-700 rounded-full mx-auto mt-3 mb-1" />

        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-neutral-500 dark:text-neutral-400 capitalize">
              Recurso multimedia · {item.tipo}
              {item.duracion ? ` · ${item.duracion}` : ''}
            </p>
            <h3
              id="multimedia-modal-title"
              className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-neutral-100 truncate"
            >
              {item.titulo}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar vista multimedia"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {item.tipo === 'imagen' && (
            <div className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900">
              {!imgError ? (
                <img
                  src={item.url}
                  alt={item.titulo}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full max-h-[55vh] object-contain mx-auto bg-neutral-900/5"
                />
              ) : (
                <div className="h-56 flex flex-col items-center justify-center p-6 text-center bg-[#EEF4F0] dark:bg-[#007A33]/15 text-[#005C26] dark:text-[#4ADE80]">
                  <FileText className="w-10 h-10 mb-2 opacity-70" />
                  <p className="text-sm font-semibold">{item.titulo}</p>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                    No se pudo cargar la vista previa de la imagen.
                  </p>
                </div>
              )}
            </div>
          )}

          {item.tipo === 'video' && isCapsule && (
            <div className="space-y-4">
              {/* Interactive Video Capsule Stage */}
              <div className="rounded-2xl bg-[#111814] dark:bg-[#0B0F0D] border border-neutral-800 text-white p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between text-xs text-neutral-300">
                  <span>Cápsula formativa SENA</span>
                  <span className="font-mono tabular-nums">
                    {currentChapter?.tiempo ?? '00:00'} / {item.duracion ?? '04:15'}
                  </span>
                </div>

                <div className="min-h-[120px] flex flex-col justify-center">
                  <p className="text-xs font-medium text-[#4ADE80]">
                    Capítulo {activeChapterIdx + 1} de {chapters.length}
                  </p>
                  <h4 className="mt-1 text-lg sm:text-xl font-bold text-white">
                    {currentChapter?.titulo}
                  </h4>
                  <p className="mt-2 text-sm text-neutral-300 leading-relaxed">
                    {currentChapter?.resumen}
                  </p>
                </div>

                {/* Progress & Controls */}
                <div className="space-y-3">
                  <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#22C55E] transition-all"
                      style={{ width: `${capsuleProgress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsPlayingCapsule((p) => !p)}
                        className="min-h-[44px] px-4 rounded-xl bg-[#007A33] hover:bg-[#058F3E] text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                      >
                        {isPlayingCapsule ? (
                          <>
                            <Pause className="w-4 h-4" />
                            <span>Pausar</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4" />
                            <span>Reproducir guía</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCapsuleProgress(0);
                          setActiveChapterIdx(0);
                          setIsPlayingCapsule(false);
                        }}
                        aria-label="Reiniciar cápsula"
                        className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-neutral-400">
                      {capsuleProgress}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Chapter Selector */}
              {chapters.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    Capítulos de la guía
                  </p>
                  <div className="divide-y divide-neutral-100 dark:divide-neutral-800 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
                    {chapters.map((cap, idx) => {
                      const active = idx === activeChapterIdx;
                      return (
                        <button
                          key={cap.tiempo}
                          type="button"
                          onClick={() => {
                            setActiveChapterIdx(idx);
                            setCapsuleProgress(
                              Math.round((idx / chapters.length) * 100)
                            );
                          }}
                          className={`w-full px-4 py-3 text-left flex items-start gap-3 transition-colors cursor-pointer min-h-[48px] ${
                            active
                              ? 'bg-[#EEF4F0] dark:bg-[#007A33]/20'
                              : 'bg-white dark:bg-[#19221D] hover:bg-neutral-50 dark:hover:bg-neutral-800/70'
                          }`}
                        >
                          <span className="font-mono text-xs tabular-nums text-[#007A33] dark:text-[#4ADE80] font-semibold mt-0.5">
                            {cap.tiempo}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                              {cap.titulo}
                            </p>
                            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
                              {cap.resumen}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {item.tipo === 'video' && !isCapsule && (
            <div className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-black">
              <video
                src={item.url}
                controls
                className="w-full max-h-[55vh]"
              >
                Tu navegador no soporta la reproducción de video.
              </video>
            </div>
          )}

          <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            {item.descripcion}
          </p>
        </div>
      </div>
    </div>
  );
}

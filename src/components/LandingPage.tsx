import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
  UserPlus,
  Users,
} from 'lucide-react';
import { ChristmasTreeFloat } from './ChristmasTreeFloat';
import { AprendizProfile, Competencia, EntregaFinal } from '../types/academic';
import { ADMIN_UNICO, SENA_FICHA_DEFAULT } from '../data/senaCurriculum';

const SENA_LOGO_DATA_URI =
  'data:image/svg+xml,%3c?xml%20version=%271.0%27%20encoding=%27utf-8%27?%3e%3c!--%20Generator:%20Adobe%20Illustrator%2026.0.1,%20SVG%20Export%20Plug-In%20.%20SVG%20Version:%206.00%20Build%200)%20--%3e%3csvg%20version=%271.1%27%20id=%27Capa_1%27%20xmlns=%27http://www.w3.org/2000/svg%27%20xmlns:xlink=%27http://www.w3.org/1999/xlink%27%20x=%270px%27%20y=%270px%27%20viewBox=%270%200%201000%201000%27%20style=%27enable-background:new%200%200%201000%201000;%27%20xml:space=%27preserve%27%3e%3cstyle%20type=%27text/css%27%3e%20.st0{fill:%2339a900;}%20%3c/style%3e%3cpath%20id=%27path47-5%27%20class=%27st0%27%20d=%27M504.2,20.5c-58.3,0.1-105.6,47.4-105.5,105.8c0.1,58.3,47.4,105.6,105.7,105.6%20c58.3,0,105.6-47.3,105.6-105.7V126C609.9,67.6,562.6,20.4,504.2,20.5z%20M155.6,264.6c-18.6,0.1-37.5,1.1-55.2,5.6%20c-11.7,3-23,7.8-30.3,15.4c-9.2,9.5-10.4,22.3-5.9,33.3c4,9.7,14.8,16.9,26.8,21.1c25.9,8.9,54.6,10.7,81.8,16.3%20c5,1.2,10.6,2.6,13.7,6c3.2,4.1,1.3,9.7-4,12.2c-8.8,4.5-20.1,4.5-30.4,4.4c-9.4-0.4-19.7-1.2-27.2-5.9c-5.5-3.4-6.5-9.1-5.2-14.1%20l-60.6,0c-0.2,9.2,1.6,18.9,8.4,26.8c5.6,6.8,14.8,11.5,24.6,14.4c15.7,4.6,32.7,6,49.4,6.4c22.7,0.4,45.8-0.3,67.6-5.4%20c13-3.2,25.8-8.3,34.1-16.6c14.8-14.8,11.3-38.3-8.3-49.8c-9.8-5.7-21.5-9.2-33.4-11.5c-17.5-3.6-35.3-6.3-52.9-9.2%20c-6.2-1.2-12.8-2.3-18-5.2c-5.5-2.9-5.9-9.8-0.3-12.9c7.2-4.1,16.8-4,25.4-4c9.1,0.2,19,0.7,26.5,5c4.2,2.3,5.9,6.3,5.9,10.1%20l57.6-0.1c-0.2-7.3-1.6-14.9-6.9-21.2c-6.2-7.8-17.1-12.7-28.3-15.5C192.8,265.6,174.1,264.7,155.6,264.6L155.6,264.6z%20M280.6,268.9%20l0,137.7l168.1,0l0-30H342.3v-26.7h94.9v-29.3h-94.9l0-21.9l102.6,0l-0.1-29.7L280.6,268.9z%20M557.5,269c0,0-51.9,0-77.9,0l0,137.7%20l59,0l0-92.7l80.8,92.6l81,0.1l0-137.7l-59.1,0l0.1,92L557.5,269z%20M805.6,269.2c0,0-63.6,91.9-95.6,137.7l61.9,0l14.9-24.8h95.7%20l13.9,24.9l68.8,0L874,269.2L805.6,269.2z%20M836.6,302.1l29.4,49.9l-60.7,0.1L836.6,302.1z%20M10.6,445.6l0.5,75l280.1-1%20c14.3,3.1,22.6,12.4,19.7,33.5L138.6,854.7l56.1,52.5l266.9-461.6L10.6,445.6z%20M545.2,446.2l262.4,459.6l58-52.1L691.3,552.9%20c-2.9-21.2,5.4-30.6,19.7-33.7l280.2,1l-0.1-73.7L545.2,446.2z%20M500.9,522.3L254.8,944.7l65.4,31.9L484.4,699%20c5.7-4.6,11.4-7.1,17.1-7.3c6-0.2,12.2,2,18.3,6.8l163.8,278.4l67.4-35.2L500.9,522.3z%27/%3e%3cg%20id=%27_x23_000000ff-2%27%20transform=%27matrix(0.31570611,0,0,0.23560774,-391.49698,-10.601126)%27%3e%3c/g%3e%3c/svg%3e';

interface LandingPageProps {
  aprendices: AprendizProfile[];
  selectedAprendizId: string;
  onSelectAprendizId: (id: string) => void;
  onAddAprendiz: (nombre: string, gaes: string) => string;
  onEnterAsAprendiz: (aprendizId: string) => void;
  onEnterAsAdmin: () => void;
  entregas: EntregaFinal[];
  competencias: Competencia[];
  isDark: boolean;
  onToggleTheme: () => void;
}

export function LandingPage({
  aprendices,
  selectedAprendizId,
  onSelectAprendizId,
  onAddAprendiz,
  onEnterAsAprendiz,
  onEnterAsAdmin,
  entregas,
  competencias,
  isDark,
  onToggleTheme,
}: LandingPageProps) {
  const [showNewAprendizForm, setShowNewAprendizForm] = useState(false);
  const [newNombre, setNewNombre] = useState('');
  const [newGaes, setNewGaes] = useState(`GAES 0${aprendices.length + 1}`);
  const [welcomeImgError, setWelcomeImgError] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const pendingReviewCount = entregas.filter(
    (e) => e.revisionEstado === 'sin_revisar' || e.revisionEstado === 'en_revision'
  ).length;
  const approvedCount = entregas.filter(
    (e) => e.revisionEstado === 'aprobada'
  ).length;

  const handleRegisterAprendiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNombre.trim()) return;
    const createdId = onAddAprendiz(
      newNombre.trim(),
      newGaes.trim() || `GAES 0${aprendices.length + 1}`
    );
    onSelectAprendizId(createdId);
    setNewNombre('');
    setNewGaes(`GAES 0${aprendices.length + 2}`);
    setShowNewAprendizForm(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F6] dark:bg-[#0B0F0D] text-[#111814] dark:text-neutral-100 transition-colors">
      {/* Top Bar Contract: 3 zones */}
      <header className="bg-white dark:bg-[#121815] border-b border-neutral-200/90 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-16 py-1.5 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#inicio"
            className="inline-flex items-center gap-3 font-display text-lg sm:text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 whitespace-nowrap shrink-0"
          >
            <img
              src={SENA_LOGO_DATA_URI}
              alt="Logo SENA"
              referrerPolicy="no-referrer"
              className="w-12 h-12 sm:w-16 sm:h-16 shrink-0 object-contain"
            />
            <span>CronoSENA</span>
          </a>

          <nav
            className="hidden md:flex items-center gap-7"
            aria-label="Navegación de inicio"
          >
            <a
              href="#inicio"
              className="py-2 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 whitespace-nowrap shrink-0 transition-colors"
            >
              Propósito
            </a>
            <a
              href="#roles"
              className="py-2 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 whitespace-nowrap shrink-0 transition-colors"
            >
              Seleccionar rol
            </a>
            <a
              href="#flujo"
              className="py-2 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 whitespace-nowrap shrink-0 transition-colors"
            >
              Funcionamiento
            </a>
            <a
              href="#competencias"
              className="py-2 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 whitespace-nowrap shrink-0 transition-colors"
            >
              Competencias
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="min-w-[44px] min-h-[44px] md:min-w-[40px] md:min-h-[40px] flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#19221D] text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <a
              href="#roles"
              className="min-h-[44px] md:min-h-[40px] px-4 py-2 rounded-xl bg-[#007A33] hover:bg-[#006128] dark:bg-[#058F3E] text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Elegir rol</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Welcome / Start Image Banner */}
        <section
          aria-label="Imagen de bienvenida"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8"
        >
          <div className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161D19]">
            {!welcomeImgError ? (
              <img
                src="/assets/aistudio/Bienvenida_a_la_Navidad2_0782b166.png"
                alt="Bienvenida a la Navidad: Orígenes, Etapas y Símbolos"
                referrerPolicy="no-referrer"
                onError={() => setWelcomeImgError(true)}
                className="w-full h-auto max-h-[680px] object-contain mx-auto block"
              />
            ) : (
              <div className="py-12 px-6 text-center bg-[#EEF4F0] dark:bg-[#161D19] text-[#005C26] dark:text-[#4ADE80]">
                <p className="text-base font-semibold">
                  Bienvenida a la Navidad: Orígenes, Etapas y Símbolos
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Hero Section */}
        <section
          id="inicio"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 sm:pt-10 sm:pb-14"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
              <p className="text-xs sm:text-sm font-medium text-[#007A33] dark:text-[#4ADE80]">
                SENA · {SENA_FICHA_DEFAULT}
              </p>

              <h1 className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 leading-[1.1] text-balance">
                Cronograma de entregas finales y revisión académica centralizada.
              </h1>

              <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-2xl">
                Cada aprendiz programa sus entregas por competencia con recordatorios, notas clave y recursos multimedia, mientras un único administrador consolida la revisión y aprueba los avances de toda la ficha.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <a
                  href="#roles"
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#007A33] hover:bg-[#006128] dark:bg-[#058F3E] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 transition-colors shadow-sm"
                >
                  <span>Seleccionar perfil de acceso</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="#flujo"
                  className="min-h-[48px] px-5 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#161D19] hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-sm sm:text-base font-medium inline-flex items-center transition-colors"
                >
                  Ver cómo funciona
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-200 dark:bg-neutral-900">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/sena_gestion_workspace_1796643159353.jpg"
                    alt="Aprendiz SENA organizando el cronograma de Gestión Empresarial"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#EEF4F0] dark:bg-[#161D19] flex items-center justify-center p-6 text-center">
                    <span className="text-sm font-medium text-[#005C26] dark:text-[#4ADE80]">
                      Espacio académico TGO en Gestión Empresarial
                    </span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white">
                  <p className="text-xs text-neutral-200">
                    Proyecto Formativo · Seguimiento continuo
                  </p>
                  <p className="mt-1 text-base font-semibold tabular-nums">
                    {aprendices.length} aprendices activos · 1 administrador único · {competencias.length} competencias
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column metric strip below Hero */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Aprendices en ficha
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900 dark:text-neutral-100">
                {aprendices.length}
              </p>
            </div>
            <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Administrador revisor
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-[#007A33] dark:text-[#4ADE80]">
                1 único
              </p>
            </div>
            <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Entregas programadas
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900 dark:text-neutral-100">
                {entregas.length}
              </p>
            </div>
            <div className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Pendientes de revisión
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-[#D97706] dark:text-[#FBBF24]">
                {pendingReviewCount}
              </p>
            </div>
          </div>
        </section>

        {/* Role Selection Section */}
        <section
          id="roles"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-neutral-200/80 dark:border-neutral-800"
        >
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-medium text-[#007A33] dark:text-[#4ADE80]">
              Acceso por rol
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              Selecciona cómo deseas ingresar al cronograma
            </h2>
            <p className="mt-2 text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
              El sistema separa la gestión individual de cada aprendiz de la consola única de revisión administrativa.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* ROLE 1: APRENDIZ (MULTIPLE LEARNERS) */}
            <article className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#007A33] dark:text-[#4ADE80]">
                      Múltiples perfiles · Gestión personal
                    </p>
                    <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 inline-flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-[#007A33] dark:text-[#4ADE80]" aria-hidden="true" />
                      <span>Rol Aprendiz</span>
                    </h3>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                    {aprendices.length} registrados
                  </span>
                </div>

                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  Programa tus entregas finales por competencia, completa criterios del checklist, guarda notas clave, graba notas de voz y recibe las observaciones del administrador.
                </p>

                {/* Apprentice Picker */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Selecciona tu perfil de aprendiz</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowNewAprendizForm((s) => !s)}
                      className="text-xs font-medium text-[#007A33] dark:text-[#4ADE80] hover:underline inline-flex items-center gap-1 cursor-pointer min-h-[32px] px-1"
                    >
                      <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{showNewAprendizForm ? 'Cancelar' : 'Nuevo aprendiz'}</span>
                    </button>
                  </div>

                  {showNewAprendizForm && (
                    <form
                      onSubmit={handleRegisterAprendiz}
                      className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#101613] border border-neutral-200 dark:border-neutral-800 space-y-2.5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          required
                          value={newNombre}
                          onChange={(e) => setNewNombre(e.target.value)}
                          placeholder="Nombre completo del aprendiz..."
                          className="sm:col-span-2 min-h-[44px] px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#161D19] text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                        />
                        <input
                          type="text"
                          value={newGaes}
                          onChange={(e) => setNewGaes(e.target.value)}
                          placeholder="GAES 05"
                          className="min-h-[44px] px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#161D19] text-sm font-mono text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                        />
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="min-h-[40px] px-4 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Registrar perfil</span>
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-neutral-100 dark:divide-neutral-800 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                    {aprendices.map((apr) => {
                      const isSelected = selectedAprendizId === apr.id;
                      const aprDeliveries = entregas.filter(
                        (e) => e.aprendizId === apr.id
                      );
                      const pendingCount = aprDeliveries.filter(
                        (e) => e.estado !== 'entregada'
                      ).length;

                      return (
                        <button
                          key={apr.id}
                          type="button"
                          onClick={() => onSelectAprendizId(apr.id)}
                          className={`w-full min-h-[52px] px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#EEF4F0] dark:bg-[#007A33]/20'
                              : 'bg-white dark:bg-[#101613] hover:bg-neutral-50 dark:hover:bg-neutral-800/60'
                          }`}
                        >
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-semibold truncate ${
                                isSelected
                                  ? 'text-[#005C26] dark:text-[#4ADE80]'
                                  : 'text-neutral-900 dark:text-neutral-100'
                              }`}
                            >
                              {apr.nombre}
                            </p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                              {apr.gaes} · Ficha {apr.codigoFicha}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 text-xs tabular-nums text-neutral-600 dark:text-neutral-400">
                            <span>
                              {aprDeliveries.length} ent. ({pendingCount} pend.)
                            </span>
                            {isSelected && (
                              <CheckCircle2 className="w-4 h-4 text-[#007A33] dark:text-[#4ADE80]" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onEnterAsAprendiz(selectedAprendizId)}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#007A33] hover:bg-[#006128] dark:bg-[#058F3E] dark:hover:bg-[#007A33] text-white text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Ingresar como Aprendiz</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </article>

            {/* ROLE 2: ADMINISTRADOR ÚNICO */}
            <article className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#D97706] dark:text-[#FBBF24]">
                      Acceso único · Control y revisión
                    </p>
                    <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 inline-flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-[#007A33] dark:text-[#4ADE80]" aria-hidden="true" />
                      <span>Rol Administrador</span>
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
                    1 cuenta única
                  </span>
                </div>

                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  Un solo administrador centraliza la revisión de las entregas finales de todos los aprendices: inspecciona evidencias, reproduce notas de voz, aprueba cumplimientos o solicita ajustes puntuales.
                </p>

                {/* Sole Admin Summary Card */}
                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-[#101613] border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                        {ADMIN_UNICO.nombre}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        {ADMIN_UNICO.cargo}
                      </p>
                    </div>
                    <ClipboardCheck className="w-5 h-5 text-[#007A33] dark:text-[#4ADE80] shrink-0" />
                  </div>

                  <div className="pt-3 border-t border-neutral-200/80 dark:border-neutral-800 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-lg font-bold tabular-nums text-neutral-900 dark:text-neutral-100">
                        {aprendices.length}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        Aprendices
                      </p>
                    </div>
                    <div>
                      <p className="text-lg font-bold tabular-nums text-[#D97706] dark:text-[#FBBF24]">
                        {pendingReviewCount}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        Por revisar
                      </p>
                    </div>
                    <div>
                      <p className="text-lg font-bold tabular-nums text-[#007A33] dark:text-[#4ADE80]">
                        {approvedCount}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        Aprobadas
                      </p>
                    </div>
                  </div>
                </div>

                <ul className="space-y-2 text-sm text-neutral-600 dark:text-neutral-300">
                  <li className="flex items-start gap-2">
                    <span className="text-[#007A33] dark:text-[#4ADE80] font-semibold">01.</span>
                    <span>Visualiza entregas agrupadas por aprendiz o competencia.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#007A33] dark:text-[#4ADE80] font-semibold">02.</span>
                    <span>Revisa checklists, notas clave y archivos multimedia adjuntos.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#007A33] dark:text-[#4ADE80] font-semibold">03.</span>
                    <span>Emite dictamen (Aprobada / Requiere ajustes) con retroalimentación.</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={onEnterAsAdmin}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-white text-white dark:text-neutral-900 text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Ingresar como Administrador</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </article>
          </div>
        </section>

        {/* Workflow Section (01-04 Editorial List) */}
        <section
          id="flujo"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-neutral-200/80 dark:border-neutral-800"
        >
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-medium text-[#007A33] dark:text-[#4ADE80]">
              Flujo de trabajo académico
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              Del cronograma individual a la validación final
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                num: '01.',
                title: 'Programación por RAP',
                desc: 'Cada aprendiz agenda sus entregas finales indicando tipo de evidencia, fecha límite y criterios de verificación.',
              },
              {
                num: '02.',
                title: 'Notas y multimedia',
                desc: 'Adjunta infografías, enlaces, cápsulas por capítulos o grabaciones de voz directamente desde el celular.',
              },
              {
                num: '03.',
                title: 'Recordatorios activos',
                desc: 'Alertas configurables con anticipación de 1, 3 o 7 días para evitar vencimientos en Zajuna.',
              },
              {
                num: '04.',
                title: 'Revisión centralizada',
                desc: 'El administrador único inspecciona los avances de toda la ficha y registra aprobación o ajustes.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-2"
              >
                <p className="text-sm font-mono font-semibold text-[#007A33] dark:text-[#4ADE80]">
                  {step.num}
                </p>
                <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                  {step.title}
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Competencies Overview */}
        <section
          id="competencias"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-neutral-200/80 dark:border-neutral-800"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-xs font-medium text-[#007A33] dark:text-[#4ADE80]">
                Estructura curricular SENA
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                Competencias del TGO en Gestión Empresarial
              </h2>
            </div>
            <a
              href="#roles"
              className="text-sm font-medium text-[#007A33] dark:text-[#4ADE80] hover:underline whitespace-nowrap"
            >
              Ingresar para gestionar entregas →
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {competencias.map((c) => (
              <div
                key={c.id}
                className="bg-white dark:bg-[#161D19] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 space-y-1.5"
              >
                <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">
                  Cód. {c.codigo} · {c.trimestre}
                </p>
                <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                  {c.nombreCorto}
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {c.resultadoPrincipal}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121815]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500 dark:text-neutral-400">
          <p>
            CronoSENA · Programa Tecnólogo en Gestión Empresarial ({SENA_FICHA_DEFAULT})
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onEnterAsAprendiz(selectedAprendizId)}
              className="hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
            >
              Acceso Aprendiz
            </button>
            <button
              type="button"
              onClick={onEnterAsAdmin}
              className="hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
            >
              Acceso Administrador
            </button>
          </div>
        </div>
      </footer>

      <ChristmasTreeFloat />
    </div>
  );
}

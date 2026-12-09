export type UserRole = 'aprendiz' | 'administrador';

export type RevisionEstado = 'sin_revisar' | 'en_revision' | 'aprobada' | 'ajustes';

export type EvidenciaTipo = 'Producto' | 'Desempeño' | 'Conocimiento';

export type EntregaEstado = 'pendiente' | 'en_progreso' | 'entregada';

export type Prioridad = 'alta' | 'media' | 'baja';

export type NotaCategoria = 'criterio' | 'instructor' | 'checklist' | 'concepto';

export type MultimediaTipo = 'imagen' | 'audio' | 'video' | 'documento';

export type NavTab = 'cronograma' | 'competencias' | 'notas' | 'recordatorios';

export interface AprendizProfile {
  id: string;
  nombre: string;
  gaes: string;
  codigoFicha: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Competencia {
  id: string;
  codigo: string;
  nombreCorto: string;
  nombreCompleto: string;
  trimestre: string;
  instructor: string;
  resultadoPrincipal: string;
  horasTotales: number;
}

export interface EntregaFinal {
  id: string;
  aprendizId: string;
  titulo: string;
  competenciaId: string;
  rapCodigo: string;
  evidenciaTipo: EvidenciaTipo;
  fechaEntregaISO: string;
  estado: EntregaEstado;
  prioridad: Prioridad;
  ficha: string;
  descripcion: string;
  checklist: ChecklistItem[];
  revisionEstado: RevisionEstado;
  comentarioAdmin?: string;
  fechaRevisionISO?: string;
}

export interface NotaClave {
  id: string;
  entregaId: string | null;
  competenciaId: string;
  categoria: NotaCategoria;
  titulo: string;
  contenido: string;
  fijada: boolean;
  creadaEnISO: string;
}

export interface MultimediaItem {
  id: string;
  entregaId: string;
  tipo: MultimediaTipo;
  titulo: string;
  descripcion: string;
  url: string;
  duracion?: string;
  transcripcion?: string;
  subidoPorUsuario?: boolean;
  creadoEnISO: string;
  capitulos?: { tiempo: string; titulo: string; resumen: string }[];
}

export interface Recordatorio {
  id: string;
  entregaId: string;
  etiquetaAnticipacion: string;
  dispararEnISO: string;
  activo: boolean;
  reconocido: boolean;
  notaAlerta?: string;
}

export interface ToastNotification {
  id: string;
  titulo: string;
  mensaje: string;
  tipo: 'recordatorio' | 'exito' | 'info';
  entregaId?: string;
}

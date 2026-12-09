import {
  AprendizProfile,
  Competencia,
  EntregaFinal,
  MultimediaItem,
  NotaClave,
  Recordatorio,
} from '../types/academic';
import { addDaysISO } from '../utils/dateHelpers';

export const SENA_FICHA_DEFAULT = 'Ficha 2874910 · TGO Gestión Empresarial';

export const ADMIN_UNICO = {
  id: 'admin-unico',
  nombre: 'Carolina Méndez',
  cargo: 'Administradora única · Revisión TGO Gestión Empresarial',
  ficha: '2874910',
};

export const INITIAL_APRENDICES: AprendizProfile[] = [
  {
    id: 'apr-1',
    nombre: 'Valentina Restrepo',
    gaes: 'GAES 01',
    codigoFicha: '2874910',
  },
  {
    id: 'apr-2',
    nombre: 'Mateo Quintero',
    gaes: 'GAES 02',
    codigoFicha: '2874910',
  },
  {
    id: 'apr-3',
    nombre: 'Sofía Cardona',
    gaes: 'GAES 03',
    codigoFicha: '2874910',
  },
  {
    id: 'apr-4',
    nombre: 'Camilo Mendoza',
    gaes: 'GAES 04',
    codigoFicha: '2874910',
  },
];

export const COMPETENCIAS_TGO: Competencia[] = [
  {
    id: 'comp-planeacion',
    codigo: '210601014',
    nombreCorto: 'Planeación Estratégica',
    nombreCompleto: 'Proponer alternativas de solución que contribuyan al logro de los objetivos de acuerdo con el nivel de importancia y responsabilidad.',
    trimestre: 'Trimestre IV',
    instructor: 'Inst. Carolina Méndez',
    resultadoPrincipal: 'Diagnosticar la unidad productiva mediante DOFA, Pestel y Modelo Canvas.',
    horasTotales: 180,
  },
  {
    id: 'comp-financiera',
    codigo: '210301019',
    nombreCorto: 'Gestión Contable y Financiera',
    nombreCompleto: 'Contabilizar los recursos de operación, inversión y financiación de acuerdo con las normas y políticas organizacionales.',
    trimestre: 'Trimestre IV',
    instructor: 'Inst. Andrés Villamizar',
    resultadoPrincipal: 'Elaborar flujo de caja proyectado, punto de equilibrio y presupuesto operativo.',
    horasTotales: 220,
  },
  {
    id: 'comp-talento',
    codigo: '210201025',
    nombreCorto: 'Gestión del Talento Humano',
    nombreCompleto: 'Preseleccionar y vincular talento humano según procedimientos técnicos y normativa laboral vigente.',
    trimestre: 'Trimestre IV',
    instructor: 'Inst. Paola Restrepo',
    resultadoPrincipal: 'Diseñar manual de funciones por competencias y plan de inducción MIPYME.',
    horasTotales: 160,
  },
  {
    id: 'comp-comercial',
    codigo: '260101021',
    nombreCorto: 'Gestión Comercial y Servicio',
    nombreCompleto: 'Fidelizar clientes y ejecutar estrategias de mercadeo digital conforme al segmento objetivo.',
    trimestre: 'Trimestre IV',
    instructor: 'Inst. Julián Cárdenas',
    resultadoPrincipal: 'Presentar plan de mercadeo relacional, embudo comercial y protocolo de servicio.',
    horasTotales: 160,
  },
  {
    id: 'comp-eventos',
    codigo: '210601002',
    nombreCorto: 'Organización de Eventos',
    nombreCompleto: 'Organizar eventos empresariales que promuevan las relaciones empresariales teniendo en cuenta el objeto social.',
    trimestre: 'Trimestre III',
    instructor: 'Inst. Diana Gómez',
    resultadoPrincipal: 'Estructurar cronograma logístico, protocolo y presupuesto de feria comercial.',
    horasTotales: 120,
  },
  {
    id: 'comp-documental',
    codigo: '210601010',
    nombreCorto: 'Gestión Documental y Procesos',
    nombreCompleto: 'Facilitar el servicio a los clientes internos y externos aplicando normativa de gestión documental.',
    trimestre: 'Trimestre III',
    instructor: 'Inst. Carlos Ospina',
    resultadoPrincipal: 'Implementar Tabla de Retención Documental (TRD) y flujogramas de archivo.',
    horasTotales: 140,
  },
];

export function createInitialEntregas(baseDate: Date): EntregaFinal[] {
  return [
    {
      id: 'ent-1',
      aprendizId: 'apr-1',
      titulo: 'Informe Final de Planeación Estratégica y Modelo Canvas',
      competenciaId: 'comp-planeacion',
      rapCodigo: 'RAP 04',
      evidenciaTipo: 'Producto',
      fechaEntregaISO: addDaysISO(baseDate, 1, 23, 59),
      estado: 'en_progreso',
      prioridad: 'alta',
      ficha: '2874910',
      descripcion:
        'Documento consolidado del proyecto formativo con matriz DOFA cruzada, objetivos SMART a 3 años, mapa estratégico y lienzo Canvas validado con la MIPYME asesorada.',
      checklist: [
        { id: 'chk-1', text: 'Validar matriz DOFA cruzada (FO, FA, DO, DA)', done: true },
        { id: 'chk-2', text: 'Ajustar propuesta de valor en lienzo Canvas', done: true },
        { id: 'chk-3', text: 'Aplicar normas APA 7ª edición y portada SENA', done: false },
        { id: 'chk-4', text: 'Subir PDF firmado a plataforma Zajuna', done: false },
      ],
      revisionEstado: 'en_revision',
      comentarioAdmin: 'Buen avance en el lienzo Canvas; falta adjuntar carta firmada en el anexo A.',
    },
    {
      id: 'ent-2',
      aprendizId: 'apr-1',
      titulo: 'Flujo de Caja Proyectado y Punto de Equilibrio a 12 Meses',
      competenciaId: 'comp-financiera',
      rapCodigo: 'RAP 03',
      evidenciaTipo: 'Producto',
      fechaEntregaISO: addDaysISO(baseDate, 3, 18, 0),
      estado: 'pendiente',
      prioridad: 'alta',
      ficha: '2874910',
      descripcion:
        'Libro de Excel formulado con costos fijos, costos variables, margen de contribución unitario, punto de equilibrio en unidades/pesos y análisis de sensibilidad.',
      checklist: [
        { id: 'chk-5', text: 'Clasificar costos fijos y variables reales de la unidad', done: true },
        { id: 'chk-6', text: 'Formular flujo de caja mensual sin celdas fijas', done: false },
        { id: 'chk-7', text: 'Redactar hoja de interpretación financiera ejecutiva', done: false },
      ],
      revisionEstado: 'sin_revisar',
    },
    {
      id: 'ent-3',
      aprendizId: 'apr-2',
      titulo: 'Sustentación Oral: Manual de Funciones y Plan de Inducción',
      competenciaId: 'comp-talento',
      rapCodigo: 'RAP 02',
      evidenciaTipo: 'Desempeño',
      fechaEntregaISO: addDaysISO(baseDate, 2, 10, 30),
      estado: 'entregada',
      prioridad: 'media',
      ficha: '2874910',
      descripcion:
        'Presentación ejecutiva de 12 minutos ante instructora y empresario invitado demostrando los perfiles ocupacionales y la ruta de inducción por cargos.',
      checklist: [
        { id: 'chk-8', text: 'Revisar 5 perfiles clave con competencias SENA', done: true },
        { id: 'chk-9', text: 'Preparar diapositivas visuales (máx. 10 láminas)', done: true },
        { id: 'chk-10', text: 'Ensayar tiempos de sustentación en equipo', done: true },
      ],
      revisionEstado: 'sin_revisar',
    },
    {
      id: 'ent-4',
      aprendizId: 'apr-3',
      titulo: 'Portafolio de Campaña Digital y Protocolo de Servicio CRM',
      competenciaId: 'comp-comercial',
      rapCodigo: 'RAP 05',
      evidenciaTipo: 'Producto',
      fechaEntregaISO: addDaysISO(baseDate, 4, 23, 59),
      estado: 'entregada',
      prioridad: 'media',
      ficha: '2874910',
      descripcion:
        'Entrega final con parrilla de contenidos de 30 días, guiones de atención multicanal (WhatsApp Business y presencial) y encuesta de satisfacción NPS.',
      checklist: [
        { id: 'chk-11', text: 'Definir arquetipo de cliente (Buyer Persona)', done: true },
        { id: 'chk-12', text: 'Diseñar 4 piezas gráficas demostrativas', done: true },
        { id: 'chk-13', text: 'Incluir protocolo PQRS según normativa vigente', done: false },
      ],
      revisionEstado: 'ajustes',
      comentarioAdmin: 'Incluir el protocolo PQRS con tiempos de respuesta según Ley 1755.',
      fechaRevisionISO: addDaysISO(baseDate, -1, 16, 0),
    },
    {
      id: 'ent-5',
      aprendizId: 'apr-4',
      titulo: 'Tabla de Retención Documental (TRD) y Mapa de Procesos',
      competenciaId: 'comp-documental',
      rapCodigo: 'RAP 01',
      evidenciaTipo: 'Conocimiento',
      fechaEntregaISO: addDaysISO(baseDate, 6, 14, 0),
      estado: 'en_progreso',
      prioridad: 'baja',
      ficha: '2874910',
      descripcion:
        'Cuestionario final y caso práctico de clasificación documental aplicando Ley 594 de 2000 y tablas de retención documental (TRD).',
      checklist: [
        { id: 'chk-14', text: 'Repasar ciclo vital del documento y series', done: true },
        { id: 'chk-15', text: 'Completar taller guía de foliación', done: false },
      ],
      revisionEstado: 'sin_revisar',
    },
    {
      id: 'ent-6',
      aprendizId: 'apr-1',
      titulo: 'Dossier Logístico y Presupuesto Rueda de Negocios',
      competenciaId: 'comp-eventos',
      rapCodigo: 'RAP 03',
      evidenciaTipo: 'Producto',
      fechaEntregaISO: addDaysISO(baseDate, -2, 23, 59),
      estado: 'entregada',
      prioridad: 'media',
      ficha: '2874910',
      descripcion:
        'Cierre de competencia con plano de montaje, cronograma minuto a minuto, lista de proveedores y acta de evaluación post-evento.',
      checklist: [
        { id: 'chk-16', text: 'Consolidar cotizaciones de sonido y logística', done: true },
        { id: 'chk-17', text: 'Adjuntar evidencias fotográficas del simulacro', done: true },
      ],
      revisionEstado: 'aprobada',
      comentarioAdmin: 'Entrega completa y aprobada. Excelente desglose presupuestal.',
      fechaRevisionISO: addDaysISO(baseDate, -1, 11, 20),
    },
    {
      id: 'ent-7',
      aprendizId: 'apr-2',
      titulo: 'Diagnóstico Financiero y Presupuesto Operativo MIPYME',
      competenciaId: 'comp-financiera',
      rapCodigo: 'RAP 04',
      evidenciaTipo: 'Producto',
      fechaEntregaISO: addDaysISO(baseDate, 5, 23, 59),
      estado: 'en_progreso',
      prioridad: 'alta',
      ficha: '2874910',
      descripcion:
        'Estado de resultados proyectado a 12 meses y cálculo de indicadores de liquidez y rentabilidad para la unidad productiva.',
      checklist: [
        { id: 'chk-18', text: 'Calcular capital de trabajo neto operativo', done: true },
        { id: 'chk-19', text: 'Validar tasas de interés y depreciación', done: false },
      ],
      revisionEstado: 'sin_revisar',
    },
  ];
}

export function createInitialNotas(baseDate: Date): NotaClave[] {
  return [
    {
      id: 'nota-1',
      entregaId: 'ent-1',
      competenciaId: 'comp-planeacion',
      categoria: 'criterio',
      titulo: 'Requisitos obligatorios de rúbrica APA 7ª y anexos',
      contenido:
        'El informe debe incluir carta de autorización de la MIPYME firmada en el anexo A, tablas numeradas según APA 7ª edición y máximo 25 páginas sin anexos.',
      fijada: true,
      creadaEnISO: addDaysISO(baseDate, -3, 15, 20),
    },
    {
      id: 'nota-2',
      entregaId: 'ent-2',
      competenciaId: 'comp-financiera',
      categoria: 'instructor',
      titulo: 'Observación del instructor sobre el margen de contribución',
      contenido:
        'Andrés indicó no mezclar gastos administrativos fijos dentro del costo unitario variable. Verificar que el punto de equilibrio incluya las prestaciones sociales del equipo operativo.',
      fijada: true,
      creadaEnISO: addDaysISO(baseDate, -2, 11, 0),
    },
    {
      id: 'nota-3',
      entregaId: 'ent-3',
      competenciaId: 'comp-talento',
      categoria: 'concepto',
      titulo: 'Diferencia entre perfil ocupacional y manual de funciones',
      contenido:
        'Para la sustentación: el perfil detalla requisitos académicos, experiencia y competencias comportamentales; el manual especifica responsabilidades diarias, jefe inmediato e indicadores de gestión.',
      fijada: false,
      creadaEnISO: addDaysISO(baseDate, -1, 17, 45),
    },
    {
      id: 'nota-4',
      entregaId: 'ent-4',
      competenciaId: 'comp-comercial',
      categoria: 'checklist',
      titulo: 'Tiempos de respuesta recomendados en protocolo CRM',
      contenido:
        'Establecer SLA máximo de 15 minutos en WhatsApp Business en horario laboral y respuesta formal a PQRS dentro de los primeros 5 días hábiles.',
      fijada: false,
      creadaEnISO: addDaysISO(baseDate, -1, 9, 10),
    },
  ];
}

export function createInitialMultimedia(baseDate: Date): MultimediaItem[] {
  return [
    {
      id: 'med-1',
      entregaId: 'ent-1',
      tipo: 'imagen',
      titulo: 'Plantilla visual: Lienzo Modelo Canvas validado',
      descripcion:
        'Referencia fotográfica de estructura de 9 bloques y tablero de prioridades estratégicas para anexar al informe final.',
      url: '/src/assets/images/infografia_modelo_negocio_1796643159296.jpg',
      creadoEnISO: addDaysISO(baseDate, -2, 10, 0),
    },
    {
      id: 'med-2',
      entregaId: 'ent-1',
      tipo: 'audio',
      titulo: 'Nota de voz: Indicaciones para la entrega final DOFA',
      descripcion: 'Resumen clave de 45s sobre cómo redactar las estrategias ofensivas (FO) y defensivas.',
      url: 'speech://nota-dofa',
      duracion: '0:42',
      transcripcion:
        'Recuerden cruzar cada fortaleza interna con al menos dos oportunidades del entorno Pestel. En las conclusiones, conecten directamente los objetivos estratégicos con las metas de ventas del último trimestre.',
      creadoEnISO: addDaysISO(baseDate, -1, 14, 30),
    },
    {
      id: 'med-3',
      entregaId: 'ent-1',
      tipo: 'video',
      titulo: 'Cápsula guía: Cómo sustentar tu proyecto formativo SENA',
      descripcion:
        'Guía paso a paso con estructura de diapositivas, manejo del tiempo y errores frecuentes ante el comité evaluador.',
      url: 'capsule://sustentacion-sena',
      duracion: '04:15',
      capitulos: [
        {
          tiempo: '00:00',
          titulo: '1. Contexto de la MIPYME',
          resumen: 'Presenta actividad económica, código CIIU y problemática detectada en menos de 90 segundos.',
        },
        {
          tiempo: '01:30',
          titulo: '2. Diagnóstico DOFA y Canvas',
          resumen: 'Destaca la propuesta de valor diferenciadora y las 3 brechas administrativas prioritarias.',
        },
        {
          tiempo: '02:55',
          titulo: '3. Impacto cuantificable',
          resumen: 'Cierra mostrando la proyección financiera y el plan de acción a 6 meses.',
        },
      ],
      creadoEnISO: addDaysISO(baseDate, -1, 18, 0),
    },
    {
      id: 'med-4',
      entregaId: 'ent-2',
      tipo: 'imagen',
      titulo: 'Ejemplo de presentación de Flujo de Caja y Métricas',
      descripcion:
        'Guía visual de cómo estructurar el resumen ejecutivo financiero y gráficas comparativas de ingresos vs. egresos.',
      url: '/src/assets/images/recurso_financiero_tgo_1796643159311.jpg',
      creadoEnISO: addDaysISO(baseDate, -2, 16, 15),
    },
    {
      id: 'med-5',
      entregaId: 'ent-3',
      tipo: 'imagen',
      titulo: 'Referencia de entorno profesional para sustentación',
      descripcion:
        'Guía de preparación visual y organización de apuntes clave para exposición ante empresarios.',
      url: '/src/assets/images/sena_gestion_workspace_1796643159353.jpg',
      creadoEnISO: addDaysISO(baseDate, -1, 11, 20),
    },
  ];
}

export function createInitialRecordatorios(baseDate: Date): Recordatorio[] {
  return [
    {
      id: 'rec-1',
      entregaId: 'ent-1',
      etiquetaAnticipacion: '1 día antes · 8:00 a. m.',
      dispararEnISO: addDaysISO(baseDate, 0, 8, 0),
      activo: true,
      reconocido: false,
      notaAlerta: 'Revisar anexos APA y subir archivo PDF a Zajuna antes de medianoche.',
    },
    {
      id: 'rec-2',
      entregaId: 'ent-2',
      etiquetaAnticipacion: '2 días antes · 6:00 p. m.',
      dispararEnISO: addDaysISO(baseDate, 1, 18, 0),
      activo: true,
      reconocido: false,
      notaAlerta: 'Validar fórmulas del punto de equilibrio con compañero de GAES.',
    },
    {
      id: 'rec-3',
      entregaId: 'ent-3',
      etiquetaAnticipacion: '3 días antes · 9:00 a. m.',
      dispararEnISO: addDaysISO(baseDate, 2, 9, 0),
      activo: true,
      reconocido: false,
      notaAlerta: 'Hacer ensayo cronometrado de 12 minutos con diapositivas listas.',
    },
    {
      id: 'rec-4',
      entregaId: 'ent-4',
      etiquetaAnticipacion: '5 días antes · 4:00 p. m.',
      dispararEnISO: addDaysISO(baseDate, 3, 16, 0),
      activo: false,
      reconocido: false,
      notaAlerta: 'Exportar piezas gráficas de campaña y verificar enlaces de prueba.',
    },
  ];
}

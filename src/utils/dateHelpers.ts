const DIAS_CORTO = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MESES_CORTO = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export function addDaysISO(baseDate: Date, days: number, hour = 23, minute = 59): string {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function getDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MESES_CORTO[d.getMonth()]}`;
}

export function formatFullDateTime(iso: string): string {
  const d = new Date(iso);
  const dia = DIAS_CORTO[d.getDay()];
  const fecha = `${d.getDate()} ${MESES_CORTO[d.getMonth()]}`;
  const horas = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const periodo = horas >= 12 ? 'p. m.' : 'a. m.';
  const hora12 = horas % 12 === 0 ? 12 : horas % 12;
  return `${dia} ${fecha} · ${hora12}:${mins} ${periodo}`;
}

export function formatRelativeDeadline(iso: string, estado: string): {
  label: string;
  urgency: 'overdue' | 'urgent' | 'soon' | 'normal' | 'done';
} {
  if (estado === 'entregada') {
    return { label: `Entregada (${formatShortDate(iso)})`, urgency: 'done' };
  }

  const now = new Date();
  const target = new Date(iso);
  const startNow = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const diffDays = Math.round((startTarget - startNow) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const abs = Math.abs(diffDays);
    return {
      label: abs === 1 ? 'Venció ayer' : `Vencida hace ${abs} días`,
      urgency: 'overdue',
    };
  }
  if (diffDays === 0) {
    return { label: 'Entrega hoy', urgency: 'urgent' };
  }
  if (diffDays === 1) {
    return { label: 'Mañana', urgency: 'urgent' };
  }
  if (diffDays <= 4) {
    return { label: `En ${diffDays} días`, urgency: 'soon' };
  }
  return { label: `En ${diffDays} días`, urgency: 'normal' };
}

export function buildScrollerDays(centerDate: Date, countBefore = 2, countAfter = 16) {
  const days: {
    key: string;
    dayShort: string;
    dayNum: number;
    monthShort: string;
    isToday: boolean;
    date: Date;
  }[] = [];

  const todayKey = getDateKey(centerDate);

  for (let i = -countBefore; i <= countAfter; i++) {
    const d = new Date(centerDate);
    d.setDate(centerDate.getDate() + i);
    const key = getDateKey(d);
    days.push({
      key,
      dayShort: DIAS_CORTO[d.getDay()],
      dayNum: d.getDate(),
      monthShort: MESES_CORTO[d.getMonth()],
      isToday: key === todayKey,
      date: d,
    });
  }
  return days;
}

export function toLocalInputDateTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

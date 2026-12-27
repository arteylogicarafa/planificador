export const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
export const SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
export const ETAPAS = ['En la plataforma', 'Despegue', 'Atravesando las nubes', 'Max Q', 'Separación de propulsores', 'Al borde del espacio', 'En órbita', 'Rumbo a la Luna', 'Travesía', 'Órbita lunar', 'Descenso', 'Alunizaje'];

export const TIPOS = {
  clase: { nombre: 'Clase', },
  entrega: { nombre: 'Entrega', },
  evento: { nombre: 'Evento', },
  cumple: { nombre: 'Cumpleaños', },
  tarea: { nombre: 'Tarea', },
  hito: { nombre: 'Hito', },
  viaje: { nombre: 'Viaje', },
  proyecto: { nombre: 'Proyecto', },
};
// Clase CSS del borde neón: verde si cuenta para una meta, si no según el tipo.
export const neon = (p) => `neon n-${p.goal ? 'meta' : p.type}`;
export const ESTADOS = ['pendiente', 'en curso', 'entregada'];
export const METAS = {
  money: { nombre: 'Dinero', },
  weight: { nombre: 'Peso', },
  books: { nombre: 'Libros', },
};
export const CLAVES = Object.keys(METAS);

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const z = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
export const fecha = (s) => new Date(`${s}T12:00:00`);
export const sumar = (s, n) => { const d = fecha(s); d.setDate(d.getDate() + n); return iso(d); };
export const dias = (a, b) => Math.round((fecha(b) - fecha(a)) / 864e5);
export const diaSemana = (s) => (fecha(s).getDay() + 6) % 7;
export const hoy = () => iso(new Date());
export const diasDelMes = (a, m) => Array.from({ length: new Date(a, m + 1, 0).getDate() }, (_, i) => `${a}-${z(m + 1)}-${z(i + 1)}`);
export const corta = (s) => fecha(s).toLocaleDateString('es', { day: 'numeric', month: 'short' });
export const larga = (s) => fecha(s).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const num = (n) => Number(n || 0).toLocaleString('es', { maximumFractionDigits: 1 });

export const inicial = () => ({
  v: 1, year: 2027, setup: false,
  goals: {
    money: { title: 'Crecer económicamente', unit: '$', start: 0, target: 10000 },
    weight: { title: 'Ponerme en forma', unit: 'kg', start: 80, target: 8 },
    books: { title: 'Leer más', unit: 'libros', start: 0, target: 12 },
  },
  logs: { money: [], weight: [], books: [] },
  plans: [], priorities: {}, board: [],
});

// Avance de una meta. upTo limita los registros hasta esa fecha.
export function avance(S, k, upTo) {
  const g = S.goals[k];
  const regs = S.logs[k].filter((r) => !upTo || r.date <= upTo).sort((a, b) => a.date.localeCompare(b.date));
  const ultimo = regs.at(-1);
  let actual = 0;
  if (k === 'money') actual = ultimo ? ultimo.value - g.start : 0;
  if (k === 'weight') actual = ultimo ? g.start - ultimo.value : 0;
  if (k === 'books') {
    // El cierre de un mes manda sobre los títulos sueltos de ese mes, para no contar dos veces.
    const meses = {};
    for (const r of regs) {
      const m = (meses[r.date.slice(0, 7)] ||= { sueltos: 0 });
      if (r.cierre) m.cierre = r.value; else m.sueltos++;
    }
    actual = Object.values(meses).reduce((t, m) => t + (m.cierre ?? m.sueltos), 0);
  }
  const pct = g.target > 0 ? Math.max(0, Math.min(1, actual / g.target)) : 0;
  return { actual: Math.round(actual * 10) / 10, pct, falta: Math.max(0, Math.round((g.target - actual) * 10) / 10), peso: ultimo?.value };
}
export const metaMes = (S, k, m) => Math.round((S.goals[k].target * (m + 1) / 12) * 10) / 10;
export const unidad = (S, k) => S.goals[k].unit;

function ocurre(p, d) {
  if (p.exceptions?.includes(d)) return false;
  if (p.repeat === 'weekly') return d >= p.start && d <= p.end && p.days.includes(diaSemana(d));
  if (p.repeat === 'yearly') return d.slice(5) === p.start.slice(5) && d >= p.start;
  return d >= p.start && d <= p.end;
}
export const planesDel = (S, d) =>
  S.plans.filter((p) => ocurre(p, d)).sort((a, b) => (a.from || '').localeCompare(b.from || ''));
export const hecho = (p, d) => (p.type === 'entrega' ? p.status === 'entregada' : Boolean(p.done?.[d]));
export const planNuevo = (d, extra = {}) => ({
  id: null, title: '', type: 'evento', start: d, end: d, from: '', to: '', place: '', notes: '',
  goal: '', repeat: 'none', days: [diaSemana(d)], status: 'pendiente', project: '', exceptions: [], done: {}, ...extra,
});
export const entregasAbiertas = (S) =>
  S.plans.filter((p) => p.type === 'entrega' && p.status !== 'entregada').sort((a, b) => a.end.localeCompare(b.end));
export function cuenta(d) {
  const n = dias(hoy(), d);
  if (n < 0) return `atrasada ${-n} día${n === -1 ? '' : 's'}`;
  if (n === 0) return 'es hoy';
  return `faltan ${n} día${n === 1 ? '' : 's'}`;
}

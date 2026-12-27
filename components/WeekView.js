'use client';
import Icon from './Icon';
import { SEMANA, corta, diaSemana, hecho, hoy, neon, planesDel, sumar } from '../lib/model';

const ALTO = 48; // píxeles por hora
const minutos = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
const hh = (h) => `${String(h).padStart(2, '0')}:00`;

// Reparte en columnas los planes que se solapan.
function colocar(ps) {
  const items = ps.map((p) => {
    const de = minutos(p.from);
    return { p, de, a: Math.min(1440, p.to && minutos(p.to) > de ? minutos(p.to) : de + 60) };
  }).sort((x, y) => x.de - y.de);
  let grupo = [], libres = [], fin = 0;
  const cerrar = () => { grupo.forEach((i) => { i.n = libres.length; }); grupo = []; libres = []; };
  for (const i of items) {
    if (i.de >= fin) cerrar();
    let c = libres.findIndex((t) => t <= i.de);
    if (c < 0) c = libres.length;
    libres[c] = i.a; i.c = c; grupo.push(i); fin = Math.max(fin, i.a);
  }
  cerrar();
  return items;
}

export default function WeekView({ S, dia, setDia, abrirDia, abrirPlan }) {
  const lunes = sumar(dia, -diaSemana(dia));
  const dd = SEMANA.map((_, i) => sumar(lunes, i));
  const columnas = dd.map((d) => ({ d, items: colocar(planesDel(S, d).filter((p) => p.from)) }));
  const todos = columnas.flatMap((x) => x.items);
  const desde = Math.min(6, ...todos.map((i) => Math.floor(i.de / 60)));
  const hasta = Math.max(22, ...todos.map((i) => Math.ceil(i.a / 60)));
  const horas = Array.from({ length: hasta - desde }, (_, i) => desde + i);
  // Una clase nueva dura de entrada un periodo de 16 semanas; se ajusta en el formulario.
  const nueva = (d, h) => abrirPlan({ nuevo: d, extra: { type: 'clase', repeat: 'weekly', end: sumar(d, 111), from: hh(h), to: hh(Math.min(23, h + 2)) } });

  return (
    <section className="card">
      <div className="cabecera">
        <div>
          <h2>Horario de la semana</h2>
          <p className="muted chico">Del {corta(dd[0])} al {corta(dd[6])}. Toca un hueco libre para ocuparlo con una clase.</p>
        </div>
        <div className="chips">
          <button className="redondo" onClick={() => setDia(sumar(dia, -7))} aria-label="Semana anterior"><Icon n="izq" /></button>
          <input type="date" value={dia} onChange={(e) => e.target.value && setDia(e.target.value)} aria-label="Ir a una fecha" />
          <button className="redondo" onClick={() => setDia(sumar(dia, 7))} aria-label="Semana siguiente"><Icon n="der" /></button>
          <button className="chip" onClick={() => setDia(hoy())}>Hoy</button>
          <button className="btn primario" onClick={() => nueva(dia, 8)}><Icon n="mas" /> Añadir horario de clase</button>
        </div>
      </div>
      <div className="desliza">
        <div className="horario">
          <span />
          {dd.map((d, i) => (
            <button key={d} className={`horario-dia ${d === hoy() ? 'hoy' : ''}`} onClick={() => abrirDia(d)}>{SEMANA[i]} <b>{Number(d.slice(8))}</b></button>
          ))}
          <div>{horas.map((h) => <div key={h} className="horario-hora muted chico">{hh(h)}</div>)}</div>
          {columnas.map(({ d, items }) => (
            <div key={d} className="horario-col" style={{ height: horas.length * ALTO }}>
              {horas.map((h) => <button key={h} className="horario-hueco" style={{ height: ALTO }} onClick={() => nueva(d, h)} aria-label={`Ocupar el ${corta(d)} a las ${hh(h)}`} />)}
              {items.map(({ p, de, a, c, n }) => (
                <button key={p.id} className={`horario-bloque vivo ${neon(p)} ${hecho(p, d) ? 'hecha' : ''}`}
                  style={{ top: ((de - desde * 60) / 60) * ALTO + 1, height: Math.max(22, ((a - de) / 60) * ALTO - 3), left: `calc(${(c / n) * 100}% + 2px)`, width: `calc(${100 / n}% - 4px)` }}
                  title={`${p.title} ${p.from}${p.to ? `–${p.to}` : ''}`} onClick={() => abrirPlan({ ...p, dia: d })}>
                  <b><Icon n={p.type} /> {p.title}</b>
                  <span>{p.from}{p.to && `–${p.to}`}</span>
                  {p.place && <span>{p.place}</span>}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

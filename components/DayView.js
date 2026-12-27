'use client';
import Icon from './Icon';
import { METAS, cuenta, dias, entregasAbiertas, hecho, hoy, larga, corta, neon, planesDel, sumar } from '../lib/model';

export default function DayView({ S, cambiar, dia, setDia, abrirPlan }) {
  const ps = planesDel(S, dia);
  const sinHora = ps.filter((p) => !p.from);
  const conHora = ps.filter((p) => p.from);
  const horas = conHora.map((p) => Number(p.from.slice(0, 2)));
  const desde = Math.min(6, ...horas);
  const hasta = Math.max(22, ...horas);
  const marcar = (p) => cambiar((s) => ({
    ...s,
    plans: s.plans.map((x) => (x.id !== p.id ? x : p.type === 'entrega'
      ? { ...x, status: x.status === 'entregada' ? 'pendiente' : 'entregada' }
      : { ...x, done: { ...x.done, [dia]: !x.done?.[dia] } })),
  }));
  const fila = (p) => (
    <div key={p.id} className={`bloque vivo ${neon(p)}`}>
      <button className={`check ${hecho(p, dia) ? 'on' : ''}`} onClick={() => marcar(p)} aria-pressed={hecho(p, dia)} aria-label={`Marcar ${p.title}`}>{hecho(p, dia) && <Icon n="ok" />}</button>
      <button className="detalle" onClick={() => abrirPlan({ ...p, dia })}>
        <b className={hecho(p, dia) ? 'hecha' : ''}><Icon n={p.type} /> {p.title}</b>
        <span className="muted chico">
          {[p.from && `${p.from}${p.to ? `–${p.to}` : ''}`, p.project, p.place, p.type === 'entrega' && p.status !== 'entregada' && cuenta(p.end), p.goal && `Meta: ${METAS[p.goal].nombre}`].filter(Boolean).join(' · ')}
        </span>
        {p.notes && <span className="chico notas">{p.notes}</span>}
      </button>
    </div>
  );
  const proximos = Array.from({ length: 7 }, (_, i) => sumar(hoy(), i)).map((d) => ({ d, ps: planesDel(S, d) })).filter((x) => x.ps.length);

  return (
    <div className="mes-cuerpo">
      <section className="card">
        <div className="cabecera">
          <h2 className="mayus">{larga(dia)}</h2>
          <div className="chips">
            <button className="redondo" onClick={() => setDia(sumar(dia, -1))} aria-label="Día anterior"><Icon n="izq" /></button>
            <input type="date" value={dia} onChange={(e) => e.target.value && setDia(e.target.value)} aria-label="Ir a una fecha" />
            <button className="redondo" onClick={() => setDia(sumar(dia, 1))} aria-label="Día siguiente"><Icon n="der" /></button>
            <button className="chip" onClick={() => setDia(hoy())}>Hoy</button>
          </div>
        </div>
        {sinHora.length > 0 && <><p className="sobre">Sin hora</p>{sinHora.map(fila)}</>}
        <p className="sobre">Horario del día</p>
        {Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i).map((h) => {
          const hh = String(h).padStart(2, '0');
          const aqui = conHora.filter((p) => Number(p.from.slice(0, 2)) === h);
          const siguen = conHora.filter((p) => p.from < `${hh}:00` && p.to > `${hh}:00`);
          return (
            <div key={h} className="hora">
              <span className="muted chico">{hh}:00</span>
              <div>
                {aqui.map(fila)}
                {siguen.map((p) => <p key={p.id} className="muted chico">Ocupado · {p.title} (hasta las {p.to})</p>)}
                {!aqui.length && !siguen.length && <button className="hueco-hora" aria-label={`Añadir a las ${hh}:00`}
                  onClick={() => abrirPlan({ nuevo: dia, extra: { from: `${hh}:00`, to: `${String(Math.min(h + 1, 23)).padStart(2, '0')}:00` } })}>+ Añadir</button>}
              </div>
            </div>
          );
        })}
      </section>
      <aside>
        <section className="card">
          <p className="sobre">Entregas pendientes</p>
          {entregasAbiertas(S).map((p) => (
            <button key={p.id} className="fila" onClick={() => abrirPlan(p)}>
              <span className={`chico ${dias(hoy(), p.end) <= 3 ? 'urgente' : 'muted'}`}>{cuenta(p.end)}</span>
              <span><Icon n="entrega" /> {p.title}{p.project && <small className="muted"> · {p.project}</small>}</span>
            </button>
          ))}
          {!entregasAbiertas(S).length && <p className="muted chico">No tienes entregas pendientes.</p>}
        </section>
        <section className="card">
          <p className="sobre">Próximos 7 días</p>
          {proximos.map(({ d, ps: l }) => (
            <div key={d}>
              <button className="fila" onClick={() => setDia(d)}><b className="chico">{d === hoy() ? 'Hoy' : corta(d)}</b></button>
              {l.map((p) => <p key={p.id} className="chico"><Icon n={p.type} /> {p.from} {p.title}</p>)}
            </div>
          ))}
          {!proximos.length && <p className="muted chico">Semana despejada.</p>}
        </section>
      </aside>
    </div>
  );
}

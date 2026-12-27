'use client';
import Icon from './Icon';
import { CLAVES, ETAPAS, MESES, METAS, SEMANA, TIPOS, avance, corta, diaSemana, diasDelMes, hecho, hoy, metaMes, num, planesDel } from '../lib/model';
import { Etapa } from './Rocket';

export default function MonthView({ S, cambiar, mes, setMes, abrirDia, abrirPlan }) {
  const dd = diasDelMes(S.year, mes);
  const h = hoy();
  const clave = dd[0].slice(0, 7);
  const lista = dd.flatMap((d) => planesDel(S, d).filter((p) => p.start === d || p.repeat !== 'none' || d === dd[0]).map((p) => ({ p, d })));
  const destacados = lista.filter(({ p }) => p.type !== 'clase');
  const clases = lista.length - destacados.length;
  const prioridad = () => {
    const t = prompt(`Prioridad de ${MESES[mes].toLowerCase()}`, S.priorities[clave] || '');
    if (t !== null) cambiar((s) => ({ ...s, priorities: { ...s.priorities, [clave]: t.trim() } }));
  };

  return (
    <>
      <section className="card mes-hero">
        <div>
          <div className="meses">
            <button className="redondo" disabled={mes === 0} onClick={() => setMes(mes - 1)} aria-label="Mes anterior"><Icon n="izq" /></button>
            <button className="redondo" disabled={mes === 11} onClick={() => setMes(mes + 1)} aria-label="Mes siguiente"><Icon n="der" /></button>
            {MESES.map((m, i) => <button key={m} className={`letra ${i === mes ? 'on' : ''}`} onClick={() => setMes(i)} aria-label={m}>{m[0]}</button>)}
          </div>
          <h1 className="nombre-mes">{MESES[mes]} <small>{S.year}</small></h1>
          <p><b>{ETAPAS[mes]}</b></p>
          <button className="chip punteada" onClick={prioridad}>{S.priorities[clave] ? S.priorities[clave] : '+ Añadir la prioridad del mes'}</button>
        </div>
        <Etapa i={mes} />
      </section>

      <div className="mes-cuerpo">
        <section className="card calendario">
          {SEMANA.map((d) => <div key={d} className="cab">{d}</div>)}
          {Array.from({ length: diaSemana(dd[0]) }, (_, i) => <div key={i} className="vacio" />)}
          {dd.map((d) => {
            const ps = planesDel(S, d);
            return (
              <div key={d} className={`casilla ${diaSemana(d) > 4 ? 'finde' : ''} ${d === h ? 'hoy' : ''}`} onClick={() => abrirDia(d)}>
                <button className="numero" aria-label={`Abrir el día ${corta(d)}`}>{Number(d.slice(8))}</button>
                {ps.slice(0, 4).map((p) => (
                  <button key={p.id} className={`evento ${p.goal ? 'meta' : ''} ${hecho(p, d) ? 'hecha' : ''}`}
                    onClick={(e) => { e.stopPropagation(); abrirPlan({ ...p, dia: d }); }}>
                    <Icon n={p.type} /> <span>{p.from && `${p.from} `}{p.title}</span>
                  </button>
                ))}
                {ps.length > 4 && <span className="muted chico">+{ps.length - 4} más</span>}
              </div>
            );
          })}
        </section>

        <aside>
          <section className="card">
            <p className="sobre">Objetivos a {corta(dd.at(-1))}</p>
            {CLAVES.map((k) => {
              const meta = metaMes(S, k, mes);
              const a = avance(S, k, dd.at(-1)).actual;
              return (
                <div key={k} className="objetivo">
                  <span><Icon n={k} /> {METAS[k].nombre}</span><b>{num(meta)} <small>{S.goals[k].unit}</small></b>
                  <span className="muted chico">Llevas {num(a)} · {a >= meta ? 'cumplido' : `faltan ${num(meta - a)}`}</span>
                  <span className="barra"><i style={{ width: `${Math.max(0, Math.min(100, (a / meta) * 100))}%` }} /></span>
                </div>
              );
            })}
          </section>
          <section className="card">
            <p className="sobre">Planes de {MESES[mes].toLowerCase()}</p>
            {destacados.map(({ p, d }) => (
              <button key={p.id + d} className="fila" onClick={() => abrirPlan({ ...p, dia: d })}>
                <span className="muted chico">{corta(d)}</span><span className={hecho(p, d) ? 'hecha' : ''}><Icon n={p.type} /> {p.title}</span>
              </button>
            ))}
            {!destacados.length && <p className="muted chico">Nada anotado todavía.</p>}
            {clases > 0 && <p className="muted chico">Además, {clases} sesiones de clase.</p>}
            <div className="chips">
              <button className="chip" onClick={() => abrirPlan({ nuevo: dd[0] })}>+ Añadir plan</button>
              <button className="chip" onClick={() => abrirPlan({ nuevo: dd[0], extra: { type: 'clase', repeat: 'weekly', end: dd.at(-1) } })}>+ Plan semanal</button>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}

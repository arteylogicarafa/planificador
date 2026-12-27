'use client';
import Icon from './Icon';
import { useState } from 'react';
import { CLAVES, MESES, METAS, SEMANA, TIPOS, dias, diaSemana, diasDelMes, hecho, hoy, metaMes, neon, num, planesDel, sumar } from '../lib/model';
import Hero from './Hero';

export default function YearView({ S, cambiar, abrirDia, abrirMes, abrirPlan, setVista, editarMetas }) {
  const [modo, setModo] = useState('grid');
  const [filtro, setFiltro] = useState('todo');
  const [arrastre, setArrastre] = useState(null);
  const h = hoy();
  const pasa = (p) => filtro === 'todo' || (filtro === 'meta' ? p.goal : p.type === filtro);
  const tono = (ps) => (ps.length ? neon(ps.find((p) => p.goal) || ps[0]) : '');
  const resumen = (m) => CLAVES.map((k) => `${METAS[k].nombre}: ${num(metaMes(S, k, m))} ${S.goals[k].unit}`).join('\n');
  const meses = MESES.map((n, m) => ({ n, m, dd: diasDelMes(S.year, m).map((d) => ({ d, ps: planesDel(S, d).filter(pasa) })) }));
  const reservados = meses.flatMap((x) => x.dd).filter((x) => x.ps.some((p) => p.goal)).length;

  const soltar = (d) => {
    if (!arrastre) return;
    if (arrastre.id) {
      cambiar((s) => ({ ...s, plans: s.plans.map((p) => (p.id === arrastre.id ? { ...p, start: d, end: sumar(d, dias(p.start, p.end)) } : p)) }));
    } else {
      const [a, b] = [arrastre.desde, d].sort();
      abrirPlan({ nuevo: a, extra: { end: b } });
    }
    setArrastre(null);
  };

  const hitos = (m) => (
    <span className="hitos">{CLAVES.map((k) => <span key={k} title={`Meta de ${METAS[k].nombre.toLowerCase()} a fin de mes`}><Icon n={k} /> {num(metaMes(S, k, m))}</span>)}</span>
  );

  return (
    <>
      <Hero S={S} setVista={setVista} editarMetas={editarMetas} />
      <section className="card">
        <div className="cabecera">
          <div>
            <h2>Los {meses.reduce((t, x) => t + x.dd.length, 0)} días</h2>
            <p className="muted chico">{S.plans.length} planes en el calendario y {reservados} días reservados para tus metas.</p>
          </div>
          <div className="segmento">
            <button className={modo === 'linea' ? 'on' : ''} onClick={() => setModo('linea')}><Icon n="lineas" /> Línea de tiempo</button>
            <button className={modo === 'grid' ? 'on' : ''} onClick={() => setModo('grid')}><Icon n="cuadricula" /> Cuadrícula</button>
          </div>
        </div>
        <div className="chips">
          {[['todo', 'Todo'], ['meta', '▲ Metas'], ...Object.entries(TIPOS).map(([k, t]) => [k, t.nombre])].map(([k, n]) => (
            <button key={k} className={`chip ${filtro === k ? 'on' : ''} ${TIPOS[k] ? `leyenda n-${k}` : ''}`} onClick={() => setFiltro(k)}>{TIPOS[k] && <Icon n={k} />}{n}</button>
          ))}
        </div>
        <div className="chips semanal">
          <span className="sobre">Cada semana</span>
          <button className="chip" onClick={() => abrirPlan({ nuevo: `${S.year}-01-01`, extra: { type: 'clase', repeat: 'weekly', end: `${S.year}-04-30` } })}><Icon n="mas" /> Semanal</button>
        </div>

        {modo === 'grid' ? (
          <div className="rejilla">
            {meses.map(({ n, m, dd }) => (
              <div key={n} className="mini">
                <button className="mini-titulo" onClick={() => abrirMes(m)}>{n}<span className="muted chico">▲ {dd.filter((x) => x.ps.some((p) => p.goal)).length}</span></button>
                <div className="semana">
                  {SEMANA.map((d) => <span key={d} className="muted dn">{d[0]}</span>)}
                  {Array.from({ length: diaSemana(dd[0].d) }, (_, i) => <span key={i} />)}
                  {dd.map(({ d, ps }) => (
                    <button key={d} className={`d ${diaSemana(d) > 4 ? 'finde' : ''} ${d === h ? 'hoy' : ''} ${ps.length ? 'con' : ''} ${tono(ps)}`}
                      title={ps.map((p) => p.title).join('\n')} aria-label={`${d}, ${ps.length} planes`} onClick={() => abrirDia(d)}>
                      {Number(d.slice(8))}
                      {ps.length > 0 && <span className="puntos">{ps.slice(0, 3).map((p) => <i key={p.id} />)}</span>}
                    </button>
                  ))}
                </div>
                {hitos(m)}
              </div>
            ))}
          </div>
        ) : (
          <div className="linea" onPointerLeave={() => setArrastre((a) => (a?.id ? a : null))}>
            {meses.map(({ n, m, dd }) => (
              <div key={n} className="tira">
                <button className="tira-mes" onClick={() => abrirMes(m)}>{n.slice(0, 3)}<small><span className="punto">▲</span> {dd.filter((x) => x.ps.some((p) => p.goal)).length}</small></button>
                {dd.map(({ d, ps }) => (
                  <div key={d} className={`celda ${diaSemana(d) > 4 ? 'finde' : ''} ${d === h ? 'hoy' : ''} ${arrastre?.desde && d >= [arrastre.desde, arrastre.hasta].sort()[0] && d <= [arrastre.desde, arrastre.hasta].sort()[1] ? 'sel' : ''}`}
                    onPointerDown={(e) => { if (e.button === 0 && e.pointerType === 'mouse') { e.preventDefault(); setArrastre({ desde: d, hasta: d }); } }}
                    onPointerEnter={() => arrastre?.desde && setArrastre({ ...arrastre, hasta: d })}
                    onPointerUp={() => arrastre?.desde && soltar(d)}
                    onDragOver={(e) => e.preventDefault()} onDrop={() => soltar(d)}>
                    <button className="numero" onClick={(e) => e.detail === 0 && abrirDia(d)} onDoubleClick={() => abrirDia(d)}>{Number(d.slice(8))}</button>
                    {ps.slice(0, 3).map((p) => (
                      <button key={p.id} className={`ficha ${neon(p)} ${hecho(p, d) ? 'hecha' : ''}`} title={p.title}
                        draggable={p.repeat === 'none'} onDragStart={() => setArrastre({ id: p.id })} onDragEnd={() => setArrastre(null)}
                        onPointerDown={(e) => e.stopPropagation()} onClick={() => abrirPlan({ ...p, dia: d })}><Icon n={p.type} /></button>
                    ))}
                    {d === dd.at(-1).d && <span className="meta-mes" title={resumen(m)}><Icon n="hito" /></span>}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
        <p className="muted chico pie">{modo === 'grid' ? 'Toca un día para programarlo. El nombre del mes abre su calendario.' : 'Arrastra sobre los días para crear un plan, o arrastra un plan para moverlo. Doble clic en un número abre ese día. La bandera de fin de mes muestra tus metas.'}</p>
      </section>
    </>
  );
}

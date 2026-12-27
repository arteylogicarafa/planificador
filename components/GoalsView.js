'use client';
import Icon from './Icon';
import { useState } from 'react';
import { CLAVES, ETAPAS, MESES, METAS, avance, corta, diasDelMes, hoy, metaMes, num, planesDel, uid } from '../lib/model';
import Hero from './Hero';
import { Etapa } from './Rocket';

const ETIQUETA = { money: 'Total que tengo ahora', weight: 'Peso de hoy (kg)', books: 'Título del libro leído' };

function Grafica({ S, k }) {
  const g = S.goals[k];
  const color = 'var(--acento)';
  const reales = MESES.map((_, m) => {
    const dd = diasDelMes(S.year, m);
    const hay = S.logs[k].some((r) => r.date >= dd[0]);
    return dd[0] <= hoy() && hay ? avance(S, k, dd.at(-1)).actual : null;
  });
  const max = Math.max(g.target, ...reales.map((v) => v || 0)) || 1;
  const x = (i) => 40 + i * 76;
  const y = (v) => 150 - (Math.max(0, v) / max) * 125;
  const puntos = [[0, 0], ...reales.map((v, i) => [i + 1, v]).filter(([, v]) => v !== null)];
  return (
    <svg viewBox="0 0 960 180" className="grafica" role="img" aria-label={`Plan contra real de ${METAS[k].nombre}`}>
      <path d={`M40 ${y(g.target)} H952 M40 150 H952`} stroke="var(--borde)" />
      <polyline fill="none" stroke="var(--muted)" points={Array.from({ length: 13 }, (_, i) => `${x(i)},${y((g.target * i) / 12)}`).join(' ')} />
      {MESES.map((m, i) => (
        <g key={m}>
          <circle cx={x(i + 1)} cy={y(metaMes(S, k, i))} r="3" fill="var(--card)" stroke="var(--muted)" />
          <text x={x(i + 1)} y={y(metaMes(S, k, i)) - 9} textAnchor="middle">{num(metaMes(S, k, i))}</text>
          <text x={x(i + 1)} y="172" textAnchor="middle">{m.slice(0, 3)}</text>
        </g>
      ))}
      <text x={x(0)} y="172" textAnchor="middle">Inicio</text>
      <polyline fill="none" stroke={color} strokeWidth="2.5" points={puntos.map(([i, v]) => `${x(i)},${y(v)}`).join(' ')} />
      {puntos.map(([i, v]) => <circle key={i} cx={x(i)} cy={y(v)} r="4.5" fill={color} />)}
    </svg>
  );
}

const COLUMNAS = { money: ['Dinero guardado', (g) => g.unit], weight: ['Peso', () => 'kg'], books: ['Libros del mes', () => 'leídos'] };

// Guarda al salir de la casilla o con Enter; la key la refresca si el valor cambia por otro lado.
function Casilla({ valor, onGuardar, ...resto }) {
  return (
    <input key={valor} type="number" inputMode="decimal" defaultValue={valor} placeholder="—" {...resto}
      onBlur={(e) => e.target.validity.valid && onGuardar(e.target.value)}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
  );
}

// Valores de partida: [fila, campo de la meta, nombre, mínimo y pie por columna].
const BASE = [
  ['Inicio', 'start', { money: [undefined, 'al empezar'], weight: [20, 'al empezar'] }],
  ['Meta del año', 'target', { money: [1, 'a ahorrar'], weight: [0.5, 'kg a bajar'], books: [1, 'a leer'] }],
];

function Cierres({ S, cambiar }) {
  const h = hoy();
  const guardar = (k, m, texto) => {
    const date = diasDelMes(S.year, m).at(-1);
    const previo = S.logs[k].find((r) => r.cierre && r.date === date);
    const value = texto === '' ? null : Number(texto);
    if (value === (previo?.value ?? null)) return;
    cambiar((s) => {
      const resto = s.logs[k].filter((r) => !(r.cierre && r.date === date));
      return { ...s, logs: { ...s.logs, [k]: value === null ? resto : [...resto, { id: uid(), date, value, cierre: true }] } };
    });
  };
  const corregir = (k, campo, texto) => {
    if (texto === '') return false;
    const value = Number(texto);
    if (value !== S.goals[k][campo]) cambiar((s) => ({ ...s, goals: { ...s.goals, [k]: { ...s.goals[k], [campo]: value } } }));
    return true;
  };
  return (
    <section className="card">
      <p className="sobre">Cierre de cada mes</p>
      <p className="muted chico">Arriba, tu punto de partida y tu meta: si te equivocaste, corrígelos ahí. Debajo, al terminar cada mes, escribe cómo vas. Todo se guarda solo.</p>
      <table className="cierres">
        <thead>
          <tr><th>Mes</th>{CLAVES.map((k) => <th key={k}>{COLUMNAS[k][0]} <small>({COLUMNAS[k][1](S.goals[k])})</small></th>)}</tr>
        </thead>
        <tbody>
          {BASE.map(([fila, campo, columnas]) => (
            <tr key={campo} className={`base ${campo}`}>
              <th scope="row">{fila}</th>
              {CLAVES.map((k) => (
                <td key={k}>
                  {columnas[k] ? (
                    <>
                      <Casilla valor={S.goals[k][campo]} min={columnas[k][0]} step={k === 'books' ? 1 : 'any'} aria-label={`${fila} de ${METAS[k].nombre}`}
                        onGuardar={(t) => corregir(k, campo, t)} />
                      <small className="muted">{columnas[k][1]}</small>
                    </>
                  ) : <span className="muted chico">Empiezas en 0</span>}
                </td>
              ))}
            </tr>
          ))}
          {MESES.map((mes, m) => {
            const date = diasDelMes(S.year, m).at(-1);
            return (
              <tr key={mes} className={h.startsWith(date.slice(0, 7)) ? 'actual' : ''}>
                <th scope="row">{mes}</th>
                {CLAVES.map((k) => {
                  const valor = S.logs[k].find((r) => r.cierre && r.date === date)?.value ?? '';
                  return (
                    <td key={k}>
                      <Casilla valor={valor} min="0" step={k === 'books' ? 1 : 'any'} aria-label={`${COLUMNAS[k][0]} en ${mes}`}
                        onGuardar={(t) => guardar(k, m, t)} />
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

export default function GoalsView({ S, cambiar, editarMetas }) {
  const [k, setK] = useState('money');
  const [date, setDate] = useState(hoy());
  const [valor, setValor] = useState('');
  const [nota, setNota] = useState('');
  const g = S.goals[k];
  const a = avance(S, k);
  const h = hoy();
  const enVuelo = h.startsWith(`${S.year}-`) ? Number(h.slice(5, 7)) - 1 : 0;
  const regs = [...S.logs[k]].sort((x, y) => y.date.localeCompare(x.date));
  const inicio = k === 'weight' ? `${num(g.start)} kg` : k === 'money' ? `${num(g.start)} ${g.unit}` : '0 libros';
  const meta = k === 'weight' ? `${num(g.start - g.target)} kg` : k === 'money' ? `${num(g.start + g.target)} ${g.unit}` : `${num(g.target)} libros`;

  const apuntar = (e) => {
    e.preventDefault();
    const r = { id: uid(), date };
    if (k === 'books') Object.assign(r, { title: valor.trim(), note: nota.trim() });
    else Object.assign(r, { value: Number(valor), note: nota.trim() });
    if (k === 'books' && !r.title) return;
    cambiar((s) => ({ ...s, logs: { ...s.logs, [k]: [...s.logs[k], r] } }));
    setValor(''); setNota('');
  };

  return (
    <>
      <Hero S={S} editarMetas={editarMetas} />
      <Cierres S={S} cambiar={cambiar} />
      <div className="segmento pestañas">
        {CLAVES.map((c) => <button key={c} className={c === k ? 'on' : ''} onClick={() => { setK(c); setValor(''); setNota(''); }}><Icon n={c} /> {METAS[c].nombre}</button>)}
      </div>
      <div className="mes-cuerpo">
        <section className="card">
          <p className="sobre"><span className="punto">▲</span> El propósito</p>
          <div className="cabecera"><h2>{g.title}</h2><button className="chip" onClick={editarMetas}>Editar esta meta</button></div>
          <dl className="cifras">
            <div><dt>Inicio</dt><dd>{inicio}</dd></div>
            <div><dt>Meta a 31 dic</dt><dd>{meta}</dd></div>
            <div><dt>Ritmo necesario</dt><dd>{num(g.target / 12)}<small> {g.unit} al mes</small></dd></div>
            <div><dt>{k === 'weight' ? 'Bajado' : 'Conseguido'}</dt><dd className="color">{num(a.actual)} <small>{g.unit}</small></dd></div>
            <div><dt>Falta</dt><dd>{num(a.falta)} <small>{g.unit}</small></dd></div>
            <div><dt>Avance</dt><dd>{Math.round(a.pct * 100)} %</dd></div>
          </dl>
        </section>
        <section className="card">
          <p className="sobre">Apunta un resultado</p>
          <form onSubmit={apuntar} className="apunte">
            <label>Fecha<input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
            <label>{ETIQUETA[k]}<input type={k === 'books' ? 'text' : 'number'} step="any" value={valor} onChange={(e) => setValor(e.target.value)} required maxLength={120} /></label>
            <label>{k === 'books' ? 'Autor o nota' : 'Nota, si quieres'}<input value={nota} onChange={(e) => setNota(e.target.value)} maxLength={200} /></label>
            <button className="btn primario">Apuntar</button>
          </form>
          <p className="muted chico">Solo un resultado apuntado mueve el cohete.</p>
          <div className="registros">
            {regs.map((r) => (
              <div key={r.id} className="fila">
                <span className="muted chico">{corta(r.date)}</span>
                <span>{r.cierre ? `Cierre de ${MESES[Number(r.date.slice(5, 7)) - 1].toLowerCase()}: ${num(r.value)} ${g.unit}` : k === 'books' ? r.title : `${num(r.value)} ${g.unit}`}{r.note && <small className="muted"> · {r.note}</small>}</span>
                <button className="quitar" aria-label="Borrar registro" onClick={() => cambiar((s) => ({ ...s, logs: { ...s.logs, [k]: s.logs[k].filter((x) => x.id !== r.id) } }))}><Icon n="cerrar" /></button>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="card">
        <p className="sobre">Plan contra real · gris: previsto · color: apuntado</p>
        <div className="desliza"><Grafica S={S} k={k} /></div>
      </section>
      <div className="etapas">
        {MESES.map((m, i) => (
          <div key={m} className={`card ${i === enVuelo ? 'actual' : ''}`}>
            <b>{m.slice(0, 3)}</b>
            <Etapa i={i} />
            <span className="muted chico">{ETAPAS[i]}</span>
            <b className="grande">{num(metaMes(S, k, i))}</b>
            <span className="muted chico">{diasDelMes(S.year, i).filter((d) => planesDel(S, d).some((p) => p.goal === k)).length} días de propósito</span>
          </div>
        ))}
      </div>
    </>
  );
}

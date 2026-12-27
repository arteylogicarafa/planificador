'use client';
import Icon from './Icon';
import { useEffect, useRef, useState } from 'react';
import { ESTADOS, METAS, SEMANA, TIPOS, larga, sumar } from '../lib/model';

export default function PlanModal({ plan, onClose, onSave, onDelete }) {
  const [p, setP] = useState(plan);
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  const set = (c, v) => setP((x) => ({ ...x, [c]: v }));
  const campo = (c) => ({ value: p[c], onChange: (e) => set(c, e.target.value) });

  const tipo = (t) => setP((x) => {
    const n = { ...x, type: t };
    if (!x.id && t === 'cumple') n.repeat = 'yearly';
    if (!x.id && t === 'clase') Object.assign(n, { repeat: 'weekly', end: x.end > x.start ? x.end : sumar(x.start, 111) });
    if (!x.id && t !== 'cumple' && t !== 'clase') n.repeat = 'none';
    return n;
  });

  const enviar = (e) => {
    e.preventDefault();
    const n = { ...p, title: p.title.trim() };
    if (!n.title) return;
    if (n.repeat === 'yearly' || n.end < n.start) n.end = n.start;
    if (n.repeat === 'weekly' && !n.days.length) return alert('Elige al menos un día de la semana.');
    onSave(n);
  };

  return (
    <dialog ref={ref} className="modal" onClose={onClose}>
      <form onSubmit={enviar}>
        <h2>{p.id ? 'Editar plan' : 'Nuevo plan'}</h2>
        <label>Qué vas a hacer<input {...campo('title')} autoFocus required maxLength={120} /></label>
        <div className="chips" role="group" aria-label="Tipo">
          {Object.entries(TIPOS).map(([k, t]) => (
            <button type="button" key={k} className={`chip ${p.type === k ? 'on' : ''}`} aria-pressed={p.type === k} onClick={() => tipo(k)}><Icon n={k} /> {t.nombre}</button>
          ))}
        </div>
        <label>Se repite<select {...campo('repeat')}>
          <option value="none">No se repite</option><option value="weekly">Cada semana</option><option value="yearly">Cada año</option>
        </select></label>
        <div className="dos">
          <label>{p.type === 'entrega' ? 'Empiezo' : p.repeat === 'yearly' ? 'Fecha' : 'Desde'}<input type="date" {...campo('start')} required /></label>
          {p.repeat !== 'yearly' && <label>{p.type === 'entrega' ? 'Fecha límite' : 'Hasta'}<input type="date" {...campo('end')} min={p.start} required /></label>}
        </div>
        {p.repeat === 'weekly' && (
          <div className="chips" role="group" aria-label="Días de la semana">
            {SEMANA.map((d, i) => (
              <button type="button" key={d} className={`chip ${p.days.includes(i) ? 'on' : ''}`} aria-pressed={p.days.includes(i)}
                onClick={() => set('days', p.days.includes(i) ? p.days.filter((x) => x !== i) : [...p.days, i])}>{d}</button>
            ))}
          </div>
        )}
        <div className="dos">
          <label>Hora de inicio<input type="time" {...campo('from')} /></label>
          <label>Hora de fin<input type="time" {...campo('to')} /></label>
        </div>
        {p.type === 'entrega' && (
          <div className="dos">
            <label>Estado<select {...campo('status')}>{ESTADOS.map((e) => <option key={e}>{e}</option>)}</select></label>
            <label>Proyecto o asignatura<input {...campo('project')} maxLength={80} /></label>
          </div>
        )}
        <label>Lugar o enlace<input {...campo('place')} maxLength={200} /></label>
        <label>Notas<textarea {...campo('notes')} rows={3} maxLength={2000} /></label>
        <label>Cuenta para la meta<select {...campo('goal')}>
          <option value="">Ninguna</option>
          {Object.entries(METAS).map(([k, m]) => <option key={k} value={k}>{m.nombre}</option>)}
        </select></label>
        <div className="acciones">
          {p.id && plan.repeat !== 'none' && plan.dia && <button type="button" className="btn peligro" onClick={() => onDelete(plan, plan.dia)} title={larga(plan.dia)}>Quitar solo este día</button>}
          {p.id && <button type="button" className="btn peligro" onClick={() => onDelete(plan)}>{plan.repeat !== 'none' ? 'Borrar toda la serie' : 'Borrar'}</button>}
          <span className="hueco" />
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn primario">Guardar</button>
        </div>
      </form>
    </dialog>
  );
}

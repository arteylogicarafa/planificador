'use client';
import Icon from './Icon';
import { useState } from 'react';
import { METAS } from '../lib/model';

export default function Setup({ S, onSave, onCancel }) {
  const [year, setYear] = useState(S.year);
  const [g, setG] = useState(S.goals);
  const campo = (k, c) => ({ value: g[k][c], onChange: (e) => setG({ ...g, [k]: { ...g[k], [c]: e.target.value } }) });
  const numero = (k, c, min) => ({ ...campo(k, c), type: 'number', step: 'any', required: true, min });
  const enviar = (e) => {
    e.preventDefault();
    const goals = {};
    for (const k of Object.keys(g)) goals[k] = { ...g[k], start: Number(g[k].start), target: Number(g[k].target) };
    onSave({ year: Number(year), goals });
  };
  const tarjeta = (k, hijos) => (
    <fieldset className="card">
      <legend><Icon n={k} /> {METAS[k].nombre}</legend>
      <label>Mi propósito<input {...campo(k, 'title')} required maxLength={60} /></label>
      {hijos}
    </fieldset>
  );
  return (
    <form className="setup" onSubmit={enviar}>
      <p className="sobre">Antes del despegue</p>
      <h1>¿Cuáles son tus metas?</h1>
      <p className="muted">Cada una tiene su propio cohete. Podrás cambiarlas cuando quieras.</p>
      <label className="year">Año<input type="number" min="2025" max="2100" value={year} onChange={(e) => setYear(e.target.value)} required /></label>
      <div className="tres">
        {tarjeta('money', <>
          <label>Moneda<select {...campo('money', 'unit')}>{['$', '€', 'Bs', 'COP', 'MXN', 'S/'].map((u) => <option key={u}>{u}</option>)}</select></label>
          <label>Cuánto tengo al empezar<input {...numero('money', 'start')} /></label>
          <label>Cuánto quiero ganar o ahorrar este año<input {...numero('money', 'target', 1)} /></label>
        </>)}
        {tarjeta('weight', <>
          <label>Mi peso actual (kg)<input {...numero('weight', 'start', 20)} /></label>
          <label>Kilos que quiero bajar<input {...numero('weight', 'target', 0.5)} /></label>
        </>)}
        {tarjeta('books', <>
          <label>Libros que quiero leer<input {...numero('books', 'target', 1)} step="1" /></label>
        </>)}
      </div>
      <div className="acciones">
        {onCancel && <button type="button" className="btn" onClick={onCancel}>Cancelar</button>}
        <button className="btn primario">{onCancel ? 'Guardar metas' : 'Iniciar el despegue'}</button>
      </div>
    </form>
  );
}

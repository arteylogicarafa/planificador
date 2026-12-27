'use client';
import Icon from './Icon';
import { useCallback, useEffect, useRef, useState } from 'react';
import { hoy, inicial, planNuevo, uid } from '../lib/model';
import { Cohete } from './Rocket';
import Setup from './Setup';
import PlanModal from './PlanModal';
import YearView from './YearView';
import MonthView from './MonthView';
import DayView from './DayView';
import BoardView from './BoardView';
import GoalsView from './GoalsView';
import WeekView from './WeekView';

const VISTAS = [['year', 'Año'], ['month', 'Mes'], ['day', 'Día'], ['week', 'Horario'], ['board', 'Tablero'], ['goals', 'Objetivos']];

function Carga() {
  return (
    <div className="carga" role="status">
      <svg viewBox="-60 -80 120 160" width="180" height="240" aria-hidden="true">
        <g className="despega"><g transform="scale(1.6)"><Cohete fuego /></g></g>
        <g fill="#4a4741" className="humo"><circle cx="-18" cy="62" r="12" /><circle cx="2" cy="58" r="16" /><circle cx="22" cy="64" r="10" /></g>
      </svg>
      <p>Preparando el despegue…</p>
    </div>
  );
}

function Login({ onOk, aviso }) {
  const [clave, setClave] = useState('');
  const [error, setError] = useState(aviso);
  const [yendo, setYendo] = useState(false);
  const entrar = async (e) => {
    e.preventDefault();
    setYendo(true);
    const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: clave }) });
    setYendo(false);
    if (r.ok) onOk(); else setError((await r.json()).error);
  };
  return (
    <form className="login card" onSubmit={entrar}>
      <h1 className="marca"><span className="logo"><Icon n="cohete" /></span> Despegue</h1>
      <label>Contraseña<input type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" autoFocus required /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn primario" disabled={yendo}>Entrar</button>
    </form>
  );
}

// modal es { nuevo: fecha, extra } o un plan existente.
function PlanAbierto({ modal, ...resto }) {
  const [plan] = useState(() => (modal.nuevo ? planNuevo(modal.nuevo, modal.extra) : modal));
  return <PlanModal plan={plan} {...resto} />;
}

export default function App() {
  const [fase, setFase] = useState('carga');
  const [S, setS] = useState(null);
  const [info, setInfo] = useState({});
  const [error, setError] = useState('');
  const [vista, setVista] = useState('year');
  const [mes, setMes] = useState(0);
  const [dia, setDia] = useState('');
  const [modal, setModal] = useState(null);
  const [editarMetas, setEditarMetas] = useState(false);
  const [menu, setMenu] = useState(false);
  const [historia, setHistoria] = useState([]);
  const [estado, setEstado] = useState('');
  const g = useRef({ version: 0, pendiente: null, enviando: false, timer: null });
  const actual = useRef(null);

  const cargar = useCallback(async (espera = 0) => {
    try {
      const [r] = await Promise.all([fetch('/api/state', { cache: 'no-store' }), new Promise((ok) => setTimeout(ok, espera))]);
      const j = await r.json();
      if (r.status === 401) { setError(j.error === 'sesion' ? '' : j.error); return setFase('login'); }
      if (!r.ok) throw new Error(j.error);
      const s = j.data || inicial();
      g.current.version = j.version;
      actual.current = s;
      setS(s); setInfo(j); setError(''); setHistoria([]);
      const h = hoy();
      const d = h.startsWith(`${s.year}-`) ? h : `${s.year}-01-01`;
      setDia(d); setMes(Number(d.slice(5, 7)) - 1);
      setFase('app');
    } catch (e) { setError(e.message || 'No hay conexión.'); setFase('error'); }
  }, []);

  useEffect(() => {
    try { document.documentElement.dataset.tema = localStorage.getItem('tema') || 'oscuro'; } catch {}
    cargar(1400);
  }, [cargar]);

  const enviar = useCallback(async () => {
    const c = g.current;
    if (c.enviando || !c.pendiente) return;
    c.enviando = true;
    const data = c.pendiente; c.pendiente = null;
    try {
      const r = await fetch('/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data, version: c.version }) });
      if (r.status === 409) {
        alert('Se guardaron cambios desde otro dispositivo. Voy a cargar la versión más reciente; repite tu último cambio.');
        c.pendiente = null; await cargar();
      } else if (r.status === 401) {
        c.pendiente ||= data; setFase('login'); return;
      } else if (!r.ok) throw new Error();
      else { c.version = (await r.json()).version; setEstado(c.pendiente ? 'Guardando…' : 'Guardado'); }
    } catch {
      c.pendiente ||= data; setEstado('Sin guardar: reintentando…');
      clearTimeout(c.timer); c.timer = setTimeout(enviar, 4000);
      return;
    } finally { c.enviando = false; }
    if (c.pendiente) enviar();
  }, [cargar]);

  const programar = useCallback((s) => {
    actual.current = s; setS(s); setEstado('Guardando…');
    g.current.pendiente = s;
    clearTimeout(g.current.timer); g.current.timer = setTimeout(enviar, 400);
  }, [enviar]);

  // Todo cambio pasa por aquí: guarda y permite deshacer.
  const cambiar = useCallback((fn) => {
    const antes = actual.current;
    setHistoria((h) => [...h.slice(-29), antes]);
    programar(fn(antes));
  }, [programar]);

  useEffect(() => {
    const aviso = (e) => { if (g.current.pendiente || g.current.enviando) e.preventDefault(); };
    window.addEventListener('beforeunload', aviso);
    return () => window.removeEventListener('beforeunload', aviso);
  }, []);

  if (fase === 'carga') return <Carga />;
  if (fase === 'login') return <Login aviso={error} onOk={() => { if (g.current.pendiente) { setFase('app'); enviar(); } else { setFase('carga'); cargar(1400); } }} />;
  if (fase === 'error') return <div className="login card"><h1>No se pudo cargar</h1><p className="error">{error}</p><button className="btn primario" onClick={() => cargar()}>Reintentar</button></div>;

  if (!S.setup || editarMetas) {
    return <Setup S={S} onCancel={S.setup ? () => setEditarMetas(false) : null}
      onSave={(v) => {
        cambiar((s) => ({ ...s, ...v, setup: true }));
        setDia(`${v.year}-01-01`); setMes(0); setEditarMetas(false); setVista('year');
      }} />;
  }

  const guardarPlan = ({ dia: _d, ...p }) => {
    cambiar((s) => ({ ...s, plans: p.id ? s.plans.map((x) => (x.id === p.id ? p : x)) : [...s.plans, { ...p, id: uid() }] }));
    setModal(null);
  };
  const borrarPlan = (p, soloDia) => {
    cambiar((s) => ({
      ...s,
      plans: soloDia
        ? s.plans.map((x) => (x.id === p.id ? { ...x, exceptions: [...(x.exceptions || []), soloDia] } : x))
        : s.plans.filter((x) => x.id !== p.id),
    }));
    setModal(null);
  };

  const deshacer = () => {
    const antes = historia.at(-1);
    if (!antes) return;
    setHistoria(historia.slice(0, -1));
    programar(antes);
  };
  const tema = () => {
    const t = document.documentElement.dataset.tema === 'claro' ? 'oscuro' : 'claro';
    document.documentElement.dataset.tema = t;
    try { localStorage.setItem('tema', t); } catch {}
  };
  const exportar = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }));
    a.download = `despegue-${hoy()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importar = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (d.v !== 1 || !d.goals || !d.logs || !Array.isArray(d.plans) || !Array.isArray(d.board)) throw new Error();
      if (confirm('Esto reemplaza todos tus datos actuales por los de la copia. ¿Continuar?')) cambiar(() => d);
    } catch { alert('Ese archivo no es una copia de Despegue.'); }
  };
  const salir = async () => { await fetch('/api/login', { method: 'DELETE' }); setFase('login'); };

  const abrirDia = (d) => { setDia(d); setMes(Number(d.slice(5, 7)) - 1); setVista('day'); };
  const abrirMes = (m) => { setMes(m); setVista('month'); };
  const props = { S, cambiar, abrirDia, abrirMes, abrirPlan: setModal, setVista, editarMetas: () => setEditarMetas(true) };

  return (
    <div className="app">
      <header>
        <div className="marca"><span className="logo"><Icon n="cohete" /></span> <b>Despegue</b> <span className="pill">{S.year}</span></div>
        <nav aria-label="Vistas">
          {VISTAS.map(([k, n]) => <button key={k} className={vista === k ? 'on' : ''} aria-current={vista === k ? 'page' : undefined} onClick={() => setVista(k)}>{n}</button>)}
        </nav>
        <div className="herramientas">
          <span className="muted chico" aria-live="polite">{estado}</span>
          <button className="redondo" onClick={deshacer} disabled={!historia.length} title="Deshacer" aria-label="Deshacer"><Icon n="deshacer" /></button>
          <button className="redondo" onClick={tema} title="Claro / oscuro" aria-label="Cambiar tema"><Icon n="sol" /></button>
          <div className="menu">
            <button className="redondo" onClick={() => setMenu(!menu)} aria-label="Más opciones" aria-expanded={menu}><Icon n="puntos" /></button>
            {menu && (
              <div className="lista card" onClick={(e) => e.target.tagName === 'BUTTON' && setMenu(false)}>
                <button onClick={() => setEditarMetas(true)}>Cambiar mis metas</button>
                <button onClick={exportar}>Descargar copia</button>
                <label className="como-boton">Restaurar copia<input type="file" accept="application/json" onChange={importar} hidden /></label>
                {info.conPassword && <button onClick={salir}>Cerrar sesión</button>}
                <small className="muted">Guardando en {info.modo === 'neon' ? 'Neon' : 'este equipo'}</small>
              </div>
            )}
          </div>
          <button className="btn primario" onClick={() => setModal({ nuevo: vista === 'day' ? dia : vista === 'month' ? `${S.year}-${String(mes + 1).padStart(2, '0')}-01` : dia })}><Icon n="mas" /> Añadir plan</button>
        </div>
      </header>
      <main>
        {vista === 'year' && <YearView {...props} />}
        {vista === 'month' && <MonthView {...props} mes={mes} setMes={setMes} />}
        {vista === 'day' && <DayView {...props} dia={dia} setDia={(d) => { setDia(d); setMes(Number(d.slice(5, 7)) - 1); }} />}
        {vista === 'week' && <WeekView {...props} dia={dia} setDia={(d) => { setDia(d); setMes(Number(d.slice(5, 7)) - 1); }} />}
        {vista === 'board' && <BoardView {...props} />}
        {vista === 'goals' && <GoalsView {...props} />}
      </main>
      {modal && <PlanAbierto modal={modal} onClose={() => setModal(null)} onSave={guardarPlan} onDelete={borrarPlan} />}
    </div>
  );
}

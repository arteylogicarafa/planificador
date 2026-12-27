'use client';
import Icon from './Icon';
import { CLAVES, METAS, avance, dias, hoy, num } from '../lib/model';
import { Escena } from './Rocket';

export default function Hero({ S, setVista, editarMetas }) {
  const h = hoy();
  const antes = dias(h, `${S.year}-01-01`);
  const quedan = dias(h, `${S.year}-12-31`);
  const [t, texto] = antes > 0 ? [`T-${antes}`, 'días para el despegue'] : quedan >= 0 ? [`T+${1 - antes}`, `días de vuelo · quedan ${quedan}`] : ['Fin', 'misión terminada'];
  return (
    <section className="card hero">
      <div className="titular">
        <div><p className="sobre">Tres propósitos para el año</p><span className="anio">{S.year}</span></div>
        <div><b className="te">{t}</b><span className="muted chico">{texto}</span></div>
        <button className="btn editar-metas" onClick={editarMetas}>Editar metas</button>
      </div>
      <div className="tres">
        {CLAVES.map((k) => {
          const a = avance(S, k);
          const g = S.goals[k];
          return (
            <button key={k} className="mision" onClick={() => setVista?.('goals')}>
              <Escena pct={a.pct}  />
              <b><span className="punto">▲</span> {g.title} <Icon n={k} /></b>
              <span className="chico"><strong>{num(a.actual)}</strong> ahora, <strong>{num(g.target)}</strong> {k === 'weight' ? 'kg por bajar' : g.unit} para llegar</span>
              <span className="barra marcas"><i style={{ width: `${a.pct * 100}%` }} /></span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

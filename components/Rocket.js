'use client';
import { useEffect, useId, useState } from 'react';
import { ETAPAS } from '../lib/model';

export function Cohete({ color = '#2ee6a6', fuego = false }) {
  return (
    <g>
      {fuego && <path className="llama" d="M-5 17 Q0 44 5 17 Z" fill="#ffb347" />}
      <path d="M-8 6 L-15 19 L-8 17 Z M8 6 L15 19 L8 17 Z" fill="#a9a59c" />
      <path d="M0 -26 C9 -15 9 -3 8 17 L-8 17 C-9 -3 -9 -15 0 -26 Z" fill="#f2eee6" />
      <rect x="-8" y="8" width="16" height="4" fill={color} />
      <circle cy="-6" r="4" fill="#181815" stroke={color} strokeWidth="1.5" />
    </g>
  );
}

const ESTRELLAS = Array.from({ length: 60 }, (_, i) => [(i * 137.5) % 400, (i * 71.3) % 190, i % 7 === 0 ? 1.4 : 0.7]);
const P = [[70, 196], [78, 70], [200, 52], [322, 50]];
const bez = (t) => [0, 1].map((i) => (1 - t) ** 3 * P[0][i] + 3 * (1 - t) ** 2 * t * P[1][i] + 3 * (1 - t) * t * t * P[2][i] + t ** 3 * P[3][i]);
const angulo = (t) => {
  if (t <= 0) return 0;
  const [a, b] = [bez(Math.max(0, t - 0.02)), bez(Math.min(1, t + 0.02))];
  return (Math.atan2(b[0] - a[0], a[1] - b[1]) * 180) / Math.PI;
};

// Escena de una meta: plataforma, trayectoria con los 12 meses, luna y cohete según el avance.
export function Escena({ pct, color = 'var(--acento)' }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    let raf, inicio;
    const paso = (ahora) => {
      inicio ??= ahora;
      const k = Math.min(1, (ahora - inicio) / 1600);
      setT(pct * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    // Si la pestaña está oculta no hay fotogramas: se coloca el valor final.
    const fin = setTimeout(() => setT(pct), 1800);
    return () => { cancelAnimationFrame(raf); clearTimeout(fin); };
  }, [pct]);
  const [x, y] = bez(t);
  const id = useId().replace(/[^a-z0-9]/gi, '');
  return (
    <svg className="escena" viewBox="0 0 400 220" role="img" aria-label={`Cohete al ${Math.round(pct * 100)} por ciento`}>
      <defs>
        <radialGradient id={`halo${id}`}><stop offset="0.45" stopColor="#f2eee6" stopOpacity=".16" /><stop offset="1" stopColor="#f2eee6" stopOpacity="0" /></radialGradient>
        <radialGradient id={`luna${id}`} cx="0.35" cy="0.35"><stop offset="0" stopColor="#f6f3ec" /><stop offset="1" stopColor="#bdb9b0" /></radialGradient>
        <linearGradient id={`izq${id}`} x1="0" x2="1"><stop stopColor="#f2eee6" stopOpacity=".3" /><stop offset="1" stopColor="#f2eee6" stopOpacity="0" /></linearGradient>
        <linearGradient id={`der${id}`} x1="1" x2="0"><stop stopColor="#f2eee6" stopOpacity=".3" /><stop offset="1" stopColor="#f2eee6" stopOpacity="0" /></linearGradient>
      </defs>
      {ESTRELLAS.map(([cx, cy, r], i) => (i % 11 === 3
        ? <path key={i} d={`M${cx - 3} ${cy}h6M${cx} ${cy - 3}v6`} stroke="#8b877f" strokeWidth=".8" />
        : <circle key={i} cx={cx} cy={cy} r={r} fill="#8b877f" opacity=".7" />))}
      <circle cx="355" cy="50" r="50" fill={`url(#halo${id})`} />
      <circle cx="355" cy="50" r="26" fill={`url(#luna${id})`} />
      <g fill="#a9a59c" opacity=".7"><circle cx="347" cy="41" r="5" /><circle cx="346" cy="55" r="3.5" /><circle cx="364" cy="47" r="2" /><circle cx="357" cy="62" r="2" /></g>
      <path d={`M${P[0]} C${P[1]} ${P[2]} ${P[3]}`} fill="none" stroke="#6d6a63" strokeDasharray="1 5" strokeLinecap="round" />
      {'EFMAMJJASOND'.split('').map((l, i) => {
        const [mx, my] = bez((i + 1) / 12);
        const color_ = t >= (i + 1) / 12 ? color : '#8b877f';
        return <g key={i}><path d={`M${mx} ${my - 3.5}v7`} stroke={color_} /><text x={mx} y={my - 8} textAnchor="middle" fontSize="8" fontWeight="600" fill={color_}>{l}</text></g>;
      })}
      <path d="M66 190 L27 176 L66 214 Z" fill={`url(#izq${id})`} />
      <path d="M76 190 L148 176 L90 214 Z" fill={`url(#der${id})`} />
      <rect y="200" width="400" height="20" fill="#100f0d" />
      <path d="M0 200H400" stroke="#8b877f" />
      <path d="M150 207H400M190 213H390" stroke="#3a3a35" strokeDasharray="14 7 3 7" />
      <path d="M84 200V140M96 200V140M84 140L96 155 84 170 96 185 84 200M96 140L84 155 96 170 84 185 96 200M90 140V131" stroke="#8b877f" fill="none" />
      <circle cx="90" cy="130" r="2.5" fill={color} />
      <path d="M50 200L58 195H82L90 200" stroke="#8b877f" fill="none" />
      <path d="M205 200V168H244L272 179V200M232 200V174" stroke="#6d6a63" fill="none" />
      <circle cx="318" cy="180" r="10" stroke="#8b877f" fill="none" /><path d="M314 189L311 200M322 189L325 200" stroke="#8b877f" />
      {[[27, 35], [148, -35]].map(([px, giro]) => <g key={px}><path d={`M${px} 200V176`} stroke="#8b877f" /><rect x={px - 6} y="173" width="12" height="5" rx="1" fill="#f2eee6" transform={`rotate(${giro} ${px} 176)`} /></g>)}
      {t > 0.04 && <g fill="#4a4741"><circle cx="58" cy="195" r="7" /><circle cx="71" cy="192" r="10" /><circle cx="85" cy="196" r="6" /></g>}
      <g transform={`translate(${x} ${y - 14 * (1 - Math.min(1, t * 12))}) rotate(${angulo(t)})`}><Cohete color={color} fuego={t > 0} /></g>
      <g transform={`translate(${Math.max(34, x - 36)} ${y - 26})`}>
        <rect x="-25" y="-10" width="50" height="20" rx="10" fill="#181815" stroke="#3a3a35" />
        <circle cx="-13" r="2.5" fill={color} />
        <text x="6" y="3.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#f2eee6">{Math.round(t * 100)} %</text>
      </g>
    </svg>
  );
}

// Miniatura de la etapa del vuelo de cada mes (0 = plataforma, 11 = alunizaje).
export function Etapa({ i, color = 'var(--acento)' }) {
  const pos = [[80, 56], [80, 46], [80, 34], [80, 40], [90, 40], [104, 36], [90, 42], [80, 45], [92, 42], [62, 40], [80, 32], [80, 52]][i];
  const giro = [0, 0, 0, 30, 45, 62, 90, 55, 70, 100, 180, 0][i];
  return (
    <svg viewBox="0 0 160 90" className="etapa" role="img" aria-label={ETAPAS[i]}>
      {ESTRELLAS.slice(0, 22).map(([x, y], n) => <circle key={n} cx={x % 160} cy={y % 90} r=".8" fill="#8b877f" />)}
      {i === 0 && <g stroke="#8b877f" fill="none">
        <path d="M10 76H150M96 76V30M106 76V30M96 30L106 41 96 53 106 64 96 76M106 30L96 41 106 53 96 64 106 76M101 30V22M36 76V46M128 76V46M60 76L68 72H92L100 76" />
        <path d="M36 46L101 22 128 46M36 46L80 68M128 46L80 68" strokeDasharray="4 4" opacity=".6" />
        <g fill="#f2eee6" stroke="none"><rect x="30" y="42" width="12" height="6" rx="1" transform="rotate(25 36 45)" /><rect x="122" y="42" width="12" height="6" rx="1" transform="rotate(-25 128 45)" /><circle cx="101" cy="21" r="2" /></g>
      </g>}
      {i === 1 && <g fill="#4a4741"><path d="M10 80 H150" stroke="#8b877f" /><circle cx="66" cy="76" r="9" /><circle cx="82" cy="73" r="12" /><circle cx="98" cy="77" r="8" /></g>}
      {i === 2 && <g fill="#4a4741">{[20, 45, 70, 95, 120, 145].map((x) => <circle key={x} cx={x} cy="78" r="18" />)}</g>}
      {(i === 5 || i === 6) && <path d="M0 80 Q80 50 160 80" stroke="#8b877f" strokeWidth="3" fill="none" />}
      {i >= 7 && i <= 9 && <circle cx={i === 9 ? 90 : 135} cy={i === 9 ? 48 : 24} r={[10, 18, 24][i - 7]} fill="#d9d5cc" />}
      {i >= 10 && <path d="M0 80 Q80 66 160 80 V90 H0 Z" fill="#d9d5cc" />}
      {i === 4 && <rect x="56" y="60" width="9" height="18" rx="3" fill="#8b877f" transform="rotate(30 60 70)" />}
      <g transform={`translate(${pos}) rotate(${giro}) scale(.9)`}><Cohete color={color} fuego={i > 0 && i < 11} /></g>
    </svg>
  );
}

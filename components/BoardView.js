'use client';
import Icon from './Icon';
import { useEffect, useRef, useState } from 'react';
import { uid } from '../lib/model';

async function reducir(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1000 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.82);
}

export default function BoardView({ S, cambiar }) {
  const [mov, setMov] = useState(null);
  const [aviso, setAviso] = useState('');
  const n = S.board.length;
  const sitio = () => ({ x: 24 + (n % 5) * 190, y: 24 + (Math.floor(n / 5) % 4) * 190 });
  const poner = (item) => cambiar((s) => ({ ...s, board: [...s.board, item] }));
  const editar = (id, c) => cambiar((s) => ({ ...s, board: s.board.map((i) => (i.id === id ? { ...i, ...c } : i)) }));

  const fotos = async (files) => {
    for (const [i, f] of [...files].filter((f) => f.type.startsWith('image/')).entries()) {
      setAviso('Subiendo foto…');
      try {
        const r = await fetch('/api/photo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: await reducir(f) }) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        const s = sitio();
        poner({ id: uid(), type: 'photo', photoId: j.id, x: s.x + i * 30, y: s.y + i * 30, w: 260 });
        setAviso('');
      } catch (e) { setAviso(`No se pudo subir la foto. ${e.message}`); }
    }
  };

  const ref = useRef(fotos);
  ref.current = fotos;
  useEffect(() => {
    const pegar = (e) => e.clipboardData.files.length && ref.current(e.clipboardData.files);
    window.addEventListener('paste', pegar);
    return () => window.removeEventListener('paste', pegar);
  }, []);

  return (
    <>
      <div className="cabecera">
        <p className="muted chico">{aviso || 'Suelta fotos aquí o pégalas. Todo se mueve arrastrando.'}</p>
        <div className="chips">
          <button className="chip" onClick={() => poner({ id: uid(), type: 'note', text: '', ...sitio() })}><Icon n="mas" /> Añadir nota</button>
          <label className="chip"><Icon n="mas" /> Añadir foto<input type="file" accept="image/*" multiple hidden onChange={(e) => { fotos(e.target.files); e.target.value = ''; }} /></label>
        </div>
      </div>
      <section className="tablero" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); fotos(e.dataTransfer.files); }}>
        {!n && <p className="muted centro">El tablero está vacío. Añade una nota o suelta aquí una foto de lo que quieres conseguir.</p>}
        {S.board.map((i) => {
          const pos = mov?.id === i.id ? mov : i;
          return (
            <div key={i.id} className={`pieza ${i.type}`} style={{ left: pos.x, top: pos.y }}>
              <div className="asa"
                onPointerDown={(e) => { if (e.target.closest('button')) return; e.currentTarget.setPointerCapture(e.pointerId); setMov({ id: i.id, x: i.x, y: i.y, ox: e.clientX - i.x, oy: e.clientY - i.y }); }}
                onPointerMove={(e) => mov?.id === i.id && setMov({ ...mov, x: Math.max(0, e.clientX - mov.ox), y: Math.max(0, e.clientY - mov.oy) })}
                onPointerUp={() => { if (mov && (mov.x !== i.x || mov.y !== i.y)) editar(i.id, { x: mov.x, y: mov.y }); setMov(null); }}>
                <span><Icon n="agarre" /></span>
                <button aria-label="Quitar" onClick={() => cambiar((s) => ({ ...s, board: s.board.filter((x) => x.id !== i.id) }))}><Icon n="cerrar" /></button>
              </div>
              {i.type === 'note'
                ? <textarea key={i.text} defaultValue={i.text} placeholder="Escribe aquí…" aria-label="Nota" onBlur={(e) => e.target.value !== i.text && editar(i.id, { text: e.target.value })} />
                : <img src={`/api/photo/${i.photoId}`} alt="Foto del tablero" style={{ width: i.w }} draggable={false} />}
            </div>
          );
        })}
      </section>
    </>
  );
}

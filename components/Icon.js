// Iconos de línea en un solo color: heredan el color del texto.
const TRAZOS = {
  cohete: 'M12 2c3.5 2.5 4.5 6 4 10l-1.500 4h-5L8 12c-.5-4 .500-7.500 4-10zM8 12l-3 3v4l4-2M16 12l3 3v4l-4-2M12 19v3M12 8.500v.010',
  money: 'M3 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11M16 13.500h.010',
  weight: 'M3 12h4l3-8 4 16 3-8h4',
  books: 'M12 6c-2-1.500-5-2-9-1.500v14c4-.500 7 0 9 1.500 2-1.500 5-2 9-1.500v-14c-4-.500-7 0-9 1.500zM12 6v14',
  clase: 'M2 9l10-5 10 5-10 5L2 9zM6 11v5c3.500 2.500 8.500 2.500 12 0v-5M22 9v6',
  entrega: 'M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8',
  evento: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4',
  cumple: 'M4 21V12a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9M2 21h20M4 15c2.700 2.500 5.300-2 8 0s5.300 1.500 8 0M12 10V7M12 3.500v.500',
  tarea: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 12l3 3 5-6',
  hito: 'M5 22V4M5 4h13l-3 4.500 3 4.500H5',
  viaje: 'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z',
  proyecto: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5',
  sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19',
  deshacer: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-4',
  puntos: 'M5 12h.010M12 12h.010M19 12h.010',
  mas: 'M12 5v14M5 12h14',
  izq: 'M15 6l-6 6 6 6',
  der: 'M9 6l6 6-6 6',
  cerrar: 'M6 6l12 12M18 6L6 18',
  ok: 'M5 12l5 5L19 7',
  cuadricula: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  lineas: 'M4 5h16v5H4zM4 14h16v5H4z',
  agarre: 'M9 6h.010M15 6h.010M9 12h.010M15 12h.010M9 18h.010M15 18h.010',
};

export default function Icon({ n, size = '1.05em' }) {
  return (
    <svg className="ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={TRAZOS[n]} />
    </svg>
  );
}

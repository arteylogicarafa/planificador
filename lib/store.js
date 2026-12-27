// Con DATABASE_URL guarda en Neon; sin ella, en la carpeta data/ (solo para uso local).
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';

// La integración de Neon en Vercel puede crear solo POSTGRES_URL.
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sql = url ? neon(url) : null;
const DIR = path.join(process.cwd(), 'data');
const STATE = path.join(DIR, 'state.json');
const foto = (id) => path.join(DIR, `foto-${id.replace(/[^a-z0-9-]/gi, '')}.txt`);

export const modo = () => (sql ? 'neon' : 'local');

let listo;
function preparar() {
  if (!sql) {
    if (process.env.VERCEL) throw new Error('Falta DATABASE_URL: conecta una base de datos de Neon.');
    return fs.mkdir(DIR, { recursive: true });
  }
  listo ||= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS planner_state (id int PRIMARY KEY, data jsonb NOT NULL, version int NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS planner_photos (id text PRIMARY KEY, data text NOT NULL)`;
  })().catch((e) => { listo = null; throw e; });
  return listo;
}

async function leerArchivo(f) {
  try { return await fs.readFile(f, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}

export async function leer() {
  await preparar();
  if (sql) {
    const [r] = await sql`SELECT data, version FROM planner_state WHERE id = 1`;
    return r || { data: null, version: 0 };
  }
  const t = await leerArchivo(STATE);
  return t ? JSON.parse(t) : { data: null, version: 0 };
}

let cola = Promise.resolve();
// Devuelve la nueva versión, o null si otro dispositivo guardó antes.
export async function guardar(data, version) {
  await preparar();
  if (sql) {
    const json = JSON.stringify(data);
    const r = version === 0
      ? await sql`INSERT INTO planner_state (id, data, version) VALUES (1, ${json}::jsonb, 1) ON CONFLICT (id) DO NOTHING RETURNING version`
      : await sql`UPDATE planner_state SET data = ${json}::jsonb, version = version + 1, updated_at = now() WHERE id = 1 AND version = ${version} RETURNING version`;
    return r[0]?.version ?? null;
  }
  const turno = cola.then(async () => {
    const actual = await leer();
    if (actual.version !== version) return null;
    await fs.writeFile(`${STATE}.tmp`, JSON.stringify({ data, version: version + 1 }));
    await fs.rename(`${STATE}.tmp`, STATE);
    return version + 1;
  });
  cola = turno.catch(() => {});
  return turno;
}

export async function guardarFoto(id, data) {
  await preparar();
  if (sql) await sql`INSERT INTO planner_photos (id, data) VALUES (${id}, ${data})`;
  else await fs.writeFile(foto(id), data);
}

export async function leerFoto(id) {
  await preparar();
  if (!sql) return leerArchivo(foto(id));
  const [r] = await sql`SELECT data FROM planner_photos WHERE id = ${id}`;
  return r?.data ?? null;
}

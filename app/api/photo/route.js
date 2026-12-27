import { randomUUID } from 'node:crypto';
import { autorizado, noAutorizado } from '../../../lib/auth';
import { guardarFoto } from '../../../lib/store';

export async function POST(req) {
  if (!(await autorizado())) return noAutorizado();
  const { data } = await req.json().catch(() => ({}));
  if (typeof data !== 'string' || !data.startsWith('data:image/jpeg;base64,') || data.length > 2_000_000) {
    return Response.json({ error: 'Foto no válida o demasiado grande.' }, { status: 400 });
  }
  const id = randomUUID();
  await guardarFoto(id, data);
  return Response.json({ id });
}

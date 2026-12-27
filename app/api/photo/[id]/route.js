import { autorizado, noAutorizado } from '../../../../lib/auth';
import { leerFoto } from '../../../../lib/store';

export async function GET(_req, { params }) {
  if (!(await autorizado())) return noAutorizado();
  const data = await leerFoto((await params).id);
  if (!data) return new Response('No encontrada', { status: 404 });
  return new Response(Buffer.from(data.split(',')[1], 'base64'), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=31536000, immutable' },
  });
}

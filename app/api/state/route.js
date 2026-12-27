import { autorizado, noAutorizado } from '../../../lib/auth';
import { guardar, leer, modo } from '../../../lib/store';

export const dynamic = 'force-dynamic';
const fallo = (e) => { console.error(e); return Response.json({ error: e.message }, { status: 500 }); };

export async function GET() {
  if (!(await autorizado())) return noAutorizado();
  try {
    return Response.json({ ...(await leer()), modo: modo(), conPassword: Boolean(process.env.APP_PASSWORD) });
  } catch (e) { return fallo(e); }
}

export async function PUT(req) {
  if (!(await autorizado())) return noAutorizado();
  const { data, version } = await req.json().catch(() => ({}));
  if (!data || data.v !== 1 || !Array.isArray(data.plans) || !Number.isInteger(version)) {
    return Response.json({ error: 'Datos no válidos.' }, { status: 400 });
  }
  try {
    const v = await guardar(data, version);
    return v === null ? Response.json({ error: 'conflicto' }, { status: 409 }) : Response.json({ version: v });
  } catch (e) { return fallo(e); }
}

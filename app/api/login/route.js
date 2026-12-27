import { cookies } from 'next/headers';
import { COOKIE, DIAS_SESION, nuevaSesion, passwordCorrecta } from '../../../lib/auth';

export async function POST(req) {
  const { password } = await req.json().catch(() => ({}));
  if (!passwordCorrecta(password)) {
    await new Promise((r) => setTimeout(r, 1000));
    return Response.json({ error: 'Contraseña incorrecta.' }, { status: 401 });
  }
  (await cookies()).set(COOKIE, nuevaSesion(), {
    httpOnly: true, sameSite: 'lax', path: '/',
    secure: process.env.NODE_ENV === 'production', maxAge: DIAS_SESION * 86400,
  });
  return Response.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}

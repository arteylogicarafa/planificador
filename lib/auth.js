import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const COOKIE = 'despegue_sesion';
export const DIAS_SESION = 30;

const password = () => process.env.APP_PASSWORD || '';
const firma = (exp) => createHmac('sha256', password()).update(`despegue:${exp}`).digest('hex');
const igual = (a, b) => {
  const x = createHmac('sha256', 'cmp').update(String(a)).digest();
  const y = createHmac('sha256', 'cmp').update(String(b)).digest();
  return timingSafeEqual(x, y);
};

export const passwordCorrecta = (p) => password() !== '' && igual(p, password());

export function nuevaSesion() {
  const exp = Date.now() + DIAS_SESION * 864e5;
  return `${exp}.${firma(exp)}`;
}

// Sin contraseña solo se permite entrar en desarrollo local; en producción se bloquea.
export async function autorizado() {
  if (!password()) return process.env.NODE_ENV !== 'production';
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value || '').split('.');
  return Boolean(exp && sig && Number(exp) > Date.now() && igual(sig, firma(exp)));
}

export const noAutorizado = () =>
  Response.json({ error: password() ? 'sesion' : 'Falta configurar APP_PASSWORD en el servidor.' }, { status: 401 });

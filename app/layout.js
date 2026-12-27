import { DM_Sans } from 'next/font/google';
import './globals.css';

const sans = DM_Sans({ subsets: ['latin'], display: 'swap' });
export const metadata = { title: 'Despegue · Mi planificador anual', description: 'Metas y agenda del año' };
export const viewport = { themeColor: '#0f0c0b', width: 'device-width', initialScale: 1 };

export default function Layout({ children }) {
  return (
    <html lang="es">
      <body className={sans.className}>{children}</body>
    </html>
  );
}

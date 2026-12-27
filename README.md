# Despegue · planificador anual

Planificador y agenda personal para cumplir tres metas al año: **dinero**, **peso** y **libros**.
Cada meta tiene su cohete, que avanza según los resultados que apuntas.

## Qué incluye

- **Metas:** se configuran la primera vez y se cambian desde el menú **⋯**.
- **Año:** los tres cohetes y el calendario, en cuadrícula o línea de tiempo, con filtros.
- **Mes:** calendario, prioridad del mes, objetivo mensual y lista de planes.
- **Día:** horario por horas, casillas para marcar, entregas pendientes y próximos 7 días.
- **Tablero:** notas y fotos que se mueven arrastrando.
- **Objetivos:** registro de resultados, gráfica de plan contra real y etapas del vuelo.
- **Planes:** clases, entregas, eventos, cumpleaños, tareas, hitos, viajes y proyectos,
  con repetición semanal o anual.
- Modo claro y oscuro, deshacer, y copia de seguridad.

## Tecnología

Next.js y React. En internet se publica en Vercel y guarda los datos en Neon (Postgres).

## Verlo en local

Necesitas Node.js 20.9 o superior.

```powershell
npm install
```

```powershell
npm run dev
```

Abre http://127.0.0.1:3027

En local, sin configurar nada, los datos se guardan en la carpeta `data/`.
Para probar la contraseña, copia `.env.example` como `.env.local` y rellena `APP_PASSWORD`.

## Variables de entorno

| Variable | Para qué sirve | Dónde hace falta |
|---|---|---|
| `APP_PASSWORD` | Contraseña para entrar en la app | Vercel |
| `DATABASE_URL` o `POSTGRES_URL` | Conexión con la base de datos de Neon | Vercel (la añade Neon) |

## Subirlo a internet

### 1. GitHub (con otra cuenta)

Crea en https://github.com/new, con la cuenta de destino, un repositorio **privado** y vacío
llamado `despegue`.

Si este equipo tiene otra cuenta conectada, añade la de destino:

```powershell
gh auth login --hostname github.com --git-protocol https --web
```

```powershell
gh auth setup-git
```

Luego, en la carpeta `despegue`, cambia `TU_USUARIO` y `TU_CORREO` por los de la cuenta de destino:

```powershell
git init -b main
```

```powershell
git config user.name "TU_USUARIO"
```

```powershell
git config user.email "TU_CORREO"
```

```powershell
git add .
```

```powershell
git commit -m "Planificador anual Despegue"
```

```powershell
git remote add origin https://github.com/TU_USUARIO/despegue.git
```

```powershell
git push -u origin main
```

Para volver después a tu cuenta habitual:

```powershell
gh auth switch
```

`.gitignore` deja fuera tus datos (`data/`) y tus contraseñas (`.env*`).

### 2. Vercel

1. En https://vercel.com/new entra con la cuenta que vaya a alojar la app e importa `despegue`.
2. Antes de desplegar, añade la variable `APP_PASSWORD` con una contraseña larga.
3. Pulsa **Deploy**.

### 3. Neon (base de datos)

1. En el proyecto de Vercel, pestaña **Storage**, crea una base de datos **Neon** y conéctala al proyecto.
   Eso añade `DATABASE_URL` o `POSTGRES_URL` automáticamente; la app acepta las dos.
2. Vuelve a desplegar (**Deployments → Redeploy**).

Las tablas se crean solas la primera vez que entras.

### Pasar lo que apuntaste en local

En local: menú **⋯ → Descargar copia**. En la web publicada: **⋯ → Restaurar copia**.
La copia no incluye las imágenes del tablero; vuelve a subirlas allí.

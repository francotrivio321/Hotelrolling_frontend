# Rolling Grand Hotel — Frontend

Aplicación web cliente (SPA) para la gestión y reserva online de habitaciones de **Rolling Grand Hotel**, desarrollada con **React 19**, **Vite 6** y **Tailwind CSS v4** como Proyecto Final Full Stack MERN de **RollingCode School**.

---

## Enlaces del Proyecto

- **Aplicación en Producción (Vercel):** https://hotelrolling-frontend.vercel.app
- **API en Producción (Render):** https://hotelrolling-backend.onrender.com
- **Repositorio Backend:** https://github.com/francotrivio321/Hotelrolling_backend
- **Repositorio Frontend:** https://github.com/francotrivio321/Hotelrolling_frontend

---

## Stack Tecnológico

| Tecnología | Versión | Uso principal |
|---|---|---|
| React | `^19.0.0` | Interfaz de usuario basada en componentes |
| Vite | `^6.2.3` | Entorno de desarrollo y empaquetado de producción |
| React Router DOM | `^7.4.1` | Enrutamiento SPA y rutas protegidas por rol |
| Tailwind CSS | `^4.0.15` | Estilos responsivos y sistema de diseño boutique |
| Axios | `^1.8.4` | Cliente HTTP con soporte de cookies (`withCredentials: true`) |
| React Hook Form | `^7.55.0` | Manejo y validación de formularios |
| SweetAlert2 | `^11.17.2` | Confirmaciones y notificaciones interactivas |
| Lucide React | `^0.487.0` | Iconografía consistente en toda la aplicación |

---

## Funcionalidades Principales

- **Portada e institucional:** buscador rápido de disponibilidad por fechas y categoría en `Inicio`, historia y equipo en `Quiénes Somos`, galería interactiva con modal en `Galería` y formulario conectado a la API en `Contacto`.
- **Catálogo y detalle de habitaciones:** filtrado dinámico contra el backend por tipo y rango de fechas libres, ordenamiento por precio, carrusel de fotos, planos arquitectónicos SVG y reserva online con cálculo automático de noches/total y manejo de cruce de fechas (`HTTP 409`).
- **Autenticación y roles:** registro con checklist visual de contraseña, verificación de cuenta por código, inicio de sesión con cookie JWT `HttpOnly` e hidratación automática de sesión vía `/api/usuarios/perfil`.
- **Panel de cliente (`Mis Reservas`):** consulta del historial propio de estadías y cancelación de reservas activas.
- **Panel de administración (`/administrador`):** métricas KPI y gestión completa (CRUD) de habitaciones (con carga de imagen/URL, preview y servicios dinámicos), usuarios (edición modal, suspensión/reactivación y baja con bloqueo de auto-eliminación) y reservas (cambio de estado y eliminación).
- **Manejo de errores HTTP y 404 real:** `AlertaErrorHttp` muestra código, motivo y solución; cualquier ruta inexistente (`*`) consulta la respuesta `404` estructurada del backend.

---

## Requisitos Previos

- **Node.js** `>= 20`
- **pnpm** `>= 9` (o **npm** `>= 10`)
- Backend de **Rolling Grand Hotel** ejecutándose en local (`http://localhost:3001`) o desplegado en Render.

---

## Instalación y Configuración Local

1. **Clonar el repositorio e ingresar a la carpeta:**
   ```bash
   git clone https://github.com/francotrivio321/Hotelrolling_frontend.git
   cd Hotelrolling_frontend
   ```

2. **Instalar dependencias:**
   ```bash
   pnpm install
   # o con npm:
   npm install
   ```

3. **Configurar variables de entorno:**
   Copiá el archivo de ejemplo `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```

   Editá `.env` con la URL base de la API:
   ```env
   # Desarrollo local
   VITE_API_URL=http://localhost:3001/api

   # Producción (Render)
   # VITE_API_URL=https://hotelrolling-backend.onrender.com/api
   ```

   > **Nota:** `src/helpers/api.js` usa `import.meta.env.VITE_API_URL` con `withCredentials: true` para enviar y recibir la cookie de sesión JWT.

4. **Iniciar el servidor de desarrollo:**
   ```bash
   pnpm dev
   # o: npm run dev
   ```
   La aplicación queda disponible en `http://localhost:5173`.

---

## Scripts Disponibles

| Script | Comando (`pnpm` / `npm run`) | Descripción |
|---|---|---|
| `dev` | `pnpm dev` | Levanta el servidor de desarrollo de Vite con HMR |
| `build` | `pnpm build` | Genera el bundle optimizado de producción en `dist/` |
| `preview` | `pnpm preview` | Previsualiza localmente el build generado en `dist/` |

---

## Mapa de Rutas

### Rutas Públicas
| Ruta | Vista | Descripción |
|---|---|---|
| `/` | `Inicio` | Portada, buscador de disponibilidad y habitaciones destacadas |
| `/habitaciones` | `CatalogoHabitaciones` | Catálogo filtrable por tipo/fechas y ordenable por precio |
| `/habitaciones/:id` | `DetalleHabitacion` | Carrusel, planos SVG, fechas ocupadas y formulario de reserva |
| `/galeria` | `Galeria` | Galería fotográfica filtrable con visor modal |
| `/quienes-somos` | `QuienesSomos` | Historia, valores y equipo del hotel |
| `/contacto` | `Contacto` | Formulario de consultas conectado a `POST /api/contacto` |
| `/login` | `Login` | Inicio de sesión con redirección automática por rol |
| `/registro` | `Registro` | Registro de nuevos clientes con validaciones en vivo |
| `/verificar-cuenta` | `VerificarCuenta` | Activación de cuenta por código y reenvío |
| `*` | `Error404` | Página 404 conectada a la respuesta 404 del backend |

### Rutas Protegidas — Usuario Autenticado (`ProtectorUsuario`)
| Ruta | Vista | Descripción |
|---|---|---|
| `/mis-reservas` | `MisReservas` | Historial de reservas del cliente y cancelación |

### Rutas Protegidas — Administrador (`ProtectorAdmin`)
| Ruta | Vista | Descripción |
|---|---|---|
| `/administrador` | `Administrador` | Panel de KPIs, habitaciones, usuarios (`ModalEditarUsuario`) y reservas |
| `/administrador/habitaciones/crear` | `FormularioHabitacion` | Alta de nueva habitación con imagen y servicios |
| `/administrador/habitaciones/editar/:id` | `FormularioHabitacion` | Edición de habitación existente conservando foto actual |

---

## Credenciales de Prueba

Las cuentas iniciales cargadas mediante el script `seed` del backend son:

| Rol | Correo electrónico | Contraseña |
|---|---|---|
| **Administrador** | `admin@rollinghotel.com` | `Admin123!` |
| **Cliente** | `cliente@rollinghotel.com` | `Cliente123!` |

> También es posible registrar nuevos clientes desde `/registro`.

---

## Estructura del Proyecto

```text
frontend/
├── public/
│   ├── _redirects                    # Soporte de rutas SPA en Netlify/estáticos
│   └── images/                       # Fotos locales de habitaciones y planos SVG
│       └── planos/                   # Planos arquitectónicos (plano-101.svg .. plano-601.svg)
├── src/
│   ├── components/
│   │   ├── common/                   # Menu, Footer, Spinner, AlertaErrorHttp
│   │   ├── pages/
│   │   │   ├── admin/                # ModalEditarUsuario
│   │   │   ├── habitacion/           # CardHabitacion, FormularioHabitacion
│   │   │   ├── Administrador.jsx
│   │   │   ├── CatalogoHabitaciones.jsx
│   │   │   ├── Contacto.jsx
│   │   │   ├── DetalleHabitacion.jsx
│   │   │   ├── Error404.jsx
│   │   │   ├── Galeria.jsx
│   │   │   ├── Inicio.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MisReservas.jsx
│   │   │   ├── QuienesSomos.jsx
│   │   │   ├── Registro.jsx
│   │   │   └── VerificarCuenta.jsx
│   │   └── routes/                   # ProtectorAdmin, ProtectorUsuario
│   ├── helpers/                      # api.js, queries.js, validaciones.js, datosHabitaciones.js
│   ├── App.jsx                       # Enrutador principal, hidratación de sesión y ScrollAlInicio
│   ├── index.css                     # Configuración Tailwind CSS v4 y paleta institucional
│   └── main.jsx                      # Punto de entrada React 19
├── .env.example                      # Plantilla de variables de entorno
├── index.html                        # HTML base y tipografías Google Fonts
├── package.json                      # Dependencias y scripts
├── vercel.json                       # Rewrites SPA hacia /index.html en Vercel
└── vite.config.js                    # Configuración de Vite + Tailwind v4
```

---

## Despliegue en Vercel

1. Importar el repositorio `Hotelrolling_frontend` en [Vercel](https://vercel.com) con preset **Vite**.
2. Configurar la variable de entorno en **Project Settings → Environment Variables**:
   - `VITE_API_URL=https://hotelrolling-backend.onrender.com/api`
3. Asegurarse de incluir el dominio de Vercel (`https://hotelrolling-frontend.vercel.app`) en la variable `CORS_ORIGINS` del backend en Render, junto con `NODE_ENV=produccion` para habilitar cookies cross-site (`Secure; SameSite=None`).
4. El archivo `vercel.json` redirige todas las rutas (`/(.*)`) hacia `/index.html` para soportar recargas directas en cualquier ruta SPA.

---

## Equipo de Desarrollo

- **Mariano De Filippo** — Tech Lead
- **Franco Triviño** — Scrum Master

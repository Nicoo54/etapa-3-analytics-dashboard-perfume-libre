# Perfume Libre · Analytics Dashboard

Panel de inteligencia de negocios y métricas consolidadas (Etapa 3 — [Proyecto IAW 2026](https://iaw-2026.github.io/proyecto/), Tipo C: Marketplace) para el análisis operativo y financiero del ecosistema **Perfume Libre**.

- **Deploy en Vercel:** <https://perfume-libre-analytics.vercel.app/>
- **Enunciado:** <https://iaw-2026.github.io/proyecto/>

> **Nota de diseño:** Por la naturaleza de la aplicación (panel de analítica con gráficos, tablas y métricas consolidadas), se priorizó la **vista de escritorio (PC)** por sobre la vista móvil para ofrecer una mejor lectura y experiencia de análisis.

---

## Funcionalidades principales

Herramienta de lectura y análisis (no CRUD) organizada en **6 módulos**:

- **General (`/general`):** KPIs globales, evolución de ingresos y distribución de órdenes por estado.
- **Transacciones (`/transacciones`):** ticket promedio, tasa de conversión, órdenes canceladas, ingresos acumulados, volumen diario y últimas órdenes.
- **Usuarios (`/usuarios`):** total registrados, compradores recurrentes, crecimiento, comparativa compradores/vendedores y top compradores (en histórico completo reemplaza _Nuevos Usuarios_ por **LTV**).
- **Productos (`/productos`):** estado del catálogo, top productos más vendidos, distribución por categoría y últimos productos.
- **Calificaciones (`/calificaciones`):** promedio de reseñas, reportes pendientes, distribución por estrellas, evolución temporal y vendedores en riesgo.
- **Envíos (`/envios`):** paquetes en tránsito, entregados, tiempo promedio, distribución por estado, envíos por operador y volumen diario.

### Capacidades transversales

- **Filtro temporal global (`?rango=`):** soporta `7d`, `30d`, `mes_actual` y `all` (Histórico Completo).
- **Exportación a Excel (`.xlsx`):** endpoint protegido `GET /api/export` (con `exceljs`) para exportar la vista actual o un reporte global consolidado en formato plano.
- **Manejo de errores y rutas:** límites de error (`error.tsx`), acceso denegado (`/unauthorized`) y página `404` personalizada (`app/not-found.tsx`).

---

## Acceso (tipos de usuario)

La autenticación y el control de acceso se gestionan con **Clerk**, leyendo `rol` desde los claims del token JWT en `proxy.ts`, Server Components (`requireAdmin`) y API Routes (`verifyAdminApi`).

- **Administrador (`ADMIN`)** — único rol habilitado para acceder al dashboard (`{ "rol": "ADMIN" }`):
  - **Email:** `admin+clerk_test@iaw.com`
  - **Contraseña:** `iawuser#`
  - **Código de verificación (si Clerk lo solicita):** `424242`
- **Usuario Común (`USER`)** — sin permisos de administrador (`{ "rol": "USER" }`), redirigido automáticamente a `/unauthorized`:
  - **Email:** `buyer+clerk_test@iaw.com`
  - **Contraseña:** `iawuser#`
  - **Código de verificación (si Clerk lo solicita):** `424242`

---

## Modo de operación (Offline / Online)

Actualmente el dashboard opera con `USE_REAL_API=false` (**modo offline con datos mock precargados**):

- **Datos analíticos (Offline / Mock):** todas las métricas, gráficos, tablas y exportaciones a Excel consumen datasets mock locales organizados por rango temporal (`7d`, `30d`, `mes_actual`, `all`), simulando la consolidación de Buyer, Seller, Shipping y Feedback.
- **Autenticación y autorización (Online):** el login, cierre de sesión y validación del rol `ADMIN` se ejecutan en tiempo real contra **Clerk**.
- **Integración real preparada:** `lib/api/client.ts` y `lib/api/schemas.ts` implementan el cliente HTTP con header `x-api-key` (una API key por servicio) y validación Zod según los contratos definidos en [`API_CONTRACTS.md`](./API_CONTRACTS.md), listos para activarse con `USE_REAL_API=true`.

---

## Ejecución local

1. Copiar `.env.example` a `.env.local` y completar las claves de Clerk manteniendo `USE_REAL_API=false` para funcionar con los datos precargados.
2. Instalar dependencias y levantar el servidor de desarrollo:

```bash
npm install
npm run dev
```

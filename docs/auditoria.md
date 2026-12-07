# Auditoría Técnica y de Seguridad — Analytics Dashboard (Perfume Libre)

**Fecha:** 2026-12-07  
**Alcance:** Código fuente, configuración y contratos presentes en el repositorio (`next@16.2.9`, `react@19.2.4`, `@clerk/nextjs@7.7.1`, `xlsx@0.18.5`, `recharts@3.8.0`).  
**Verificaciones ejecutadas:** Lectura completa de configuración, `proxy.ts`, `app/`, `lib/`, `components/` y `API_CONTRACTS.md`; ejecución de `npx tsc --noEmit` (exit 0) y `npm run lint` (exit 1: 22 errores, 24 warnings).

---

## 1. Resumen ejecutivo

**Estado general:** El proyecto presenta una base funcional limpia en UI (App Router con Server Components, `Promise.all` para carga paralela y estado de filtros en URL), pero **no está listo para producción ni para activar `USE_REAL_API=true`**. Existen fallos críticos de autorización, una desconexión total entre los clientes HTTP y `API_CONTRACTS.md`, y un bug arquitectónico que hace que las exportaciones a Excel en el navegador ignoren `USE_REAL_API` y usen datos mock indefinidamente.

**Nivel de riesgo global:** **CRÍTICO**

### Puntos clave
1. **Bypass de autorización en `proxy.ts`:** La condición `!req.url.includes("/unauthorized")` permite a cualquier usuario autenticado (con rol `"invitado"`) acceder a cualquier ruta del dashboard agregando `?x=/unauthorized` a la URL.
2. **Integración con APIs reales rota y sin autenticación:** Ninguna llamada `fetch` en `lib/api/*.ts` envía el header `api-key` exigido por `API_CONTRACTS.md`, hay URLs hardcodeadas, errores de contrato (espera objetos cuando el contrato define arrays), y un typo (`process.env.useRealApi`) que deja a `getDistribucionEstados` siempre en modo mock.
3. **Exportación Excel rota en producción y con dependencia vulnerable:** `ExportButton.tsx` (`"use client"`) ejecuta `lib/api/*.ts` en el navegador, donde `process.env.USE_REAL_API` es `undefined`. Además, empaqueta `xlsx@0.18.5` (con CVEs conocidos sin parche en npm) en el bundle cliente y tiene una dependencia circular con `lib/utils/*`.
4. **Cero defensa en profundidad, observabilidad ni pruebas:** No hay verificación de rol en Server Components, no existe `error.tsx`, los `catch` devuelven `0` o `[]` en silencio (enmascarando caídas de microservicios como "cero ventas"), no hay tests, y `npm run lint` falla con 46 problemas.

---

## 2. Vulnerabilidades y seguridad

### 2.1. Bypass de autorización por validación insegura de URL
- **Severidad:** Crítica
- **Ubicación:** `proxy.ts` (líneas 15–20)
- **Evidencia concreta:**
  ```ts
  const rol = (sessionClaims?.metadata as any)?.rol || "invitado";

  if (rol !== "ADMIN" && !req.url.includes("/unauthorized")) {
    const unauthorizedUrl = new URL("/unauthorized", req.url);
    return NextResponse.redirect(unauthorizedUrl);
  }
  ```
- **Riesgo/Impacto real:** `req.url` incluye la URL completa (protocolo, host, path y **query string**). Un usuario autenticado sin rol `ADMIN` puede solicitar `/general?ref=/unauthorized` o `/usuarios?next=/unauthorized`; `req.url.includes("/unauthorized")` evaluará a `true` y omitirá la redirección, otorgando acceso completo al panel y a datos de clientes.
- **Cómo corregirlo:** Evaluar únicamente `req.nextUrl.pathname` con comparación exacta o de prefijo controlado:
  ```ts
  const isUnauthorizedRoute = req.nextUrl.pathname === "/unauthorized";
  if (rol !== "ADMIN" && !isUnauthorizedRoute) {
    return NextResponse.redirect(new URL("/unauthorized", req.url));
  }
  ```

---

### 2.2. Ausencia de defensa en profundidad en Server Components y capa de datos
- **Severidad:** Alta
- **Ubicación:** `app/(dashboard)/layout.tsx`, `app/(dashboard)/*/page.tsx`, `lib/api/*.ts`
- **Evidencia concreta:** Ningún layout ni página bajo `app/(dashboard)/` consulta `auth()` de `@clerk/nextjs/server` ni valida el rol `ADMIN` antes de invocar `getOverviewMetricas`, `getTopCompradores`, etc.
- **Riesgo/Impacto real:** Toda la seguridad descansa en `proxy.ts`. Cualquier fallo en el `matcher`, error de configuración o bypass en el proxy expone directamente métricas financieras y PII (como emails completos en `TopBuyersTable.tsx`).
- **Cómo corregirlo:** Crear un helper server-side `requireAdmin()` (usando `auth()` de `@clerk/nextjs/server` y `redirect("/unauthorized")`) e invocarlo en `app/(dashboard)/layout.tsx` y al inicio de las funciones críticas de servidor. *(Nota: en Next.js App Router, recordar que los layouts no siempre re-ejecutan en navegaciones cliente entre rutas hermanas, por lo que proteger también la capa de datos o cada `page.tsx` evita fugas).*

---

### 2.3. Llamadas a microservicios sin `api-key`, con URLs hardcodeadas y sin validación de `res.ok`
- **Severidad:** Alta
- **Ubicación:** `lib/api/overviewData.ts`, `transaccionesData.ts`, `productosData.ts`, `usuariosData.ts`, `enviosData.ts`, `calificacionesData.ts`
- **Evidencia concreta:**
  - `API_CONTRACTS.md` (líneas 15–17, 53–55, etc.) especifica como header obligatorio `api-key: [key]` en todos los endpoints.
  - Todos los `fetch(...)` en `lib/api/*.ts` se ejecutan sin objeto `headers` y apuntan a dominios hardcodeados (`https://buyer-app.vercel.app`, `https://seller-app.vercel.app`, `https://shipping-app.vercel.app`, `https://feedback-app.vercel.app`).
  - `getOverviewMetricas` (`lib/api/overviewData.ts:67-69`) llama a `.json()` sin comprobar `ordenesRes.ok`, `usuariosRes.ok` ni `feedbackRes.ok`.
- **Riesgo/Impacto real:** Con `USE_REAL_API=true`, todas las peticiones fallarán con `401/403` si los backends exigen la clave. Si los backends *no* la exigieran, sus endpoints `/api/admin/*` quedarían expuestos públicamente sin autenticación. **Por verificar:** configuración real de autenticación (`api-key`), rate limiting y CORS en los 4 servicios externos (fuera de este repositorio).
- **Cómo corregirlo:** Mover las URLs base y la `api-key` a variables de entorno privadas de servidor (sin `NEXT_PUBLIC_`) y centralizar el `fetch` en un módulo `lib/api/client.ts` que inyecte el header `api-key` y valide `res.ok`.

---

### 2.4. Dependencia `xlsx@0.18.5` con CVEs conocidos y riesgo de Formula Injection
- **Severidad:** Alta
- **Ubicación:** `package.json` (línea 25), `lib/utils/index.ts`, `lib/utils/*.ts`
- **Evidencia concreta:** `"xlsx": "^0.18.5"` se usa directamente en el cliente vía `ExportButton.tsx`. Los datos de terceros (nombres de compradores en `usuariosExport.ts`, títulos de productos en `productosExport.ts`, nombres comerciales en `calificacionesExport.ts`) se pasan sin sanitizar a `XLSX.utils.json_to_sheet(...)`.
- **Riesgo/Impacto real:**
  1. SheetJS dejó de publicar parches de seguridad en npm después de `0.18.5`, versión afectada por vulnerabilidades conocidas de Prototype Pollution y ReDoS. **Por verificar:** salida exacta de `npm audit` en el entorno local (no ejecutado por falta de acceso de red).
  2. Si un usuario malicioso registra un nombre o título que empiece por `=`, `+`, `-` o `@` (ej. `=HYPERLINK(...)`), el administrador que abra el `.xlsx` exportado queda expuesto a **CSV/Formula Injection**.
- **Cómo corregirlo:** Reemplazar `xlsx` por `exceljs` ejecutado exclusivamente en servidor (Route Handler), y anteponer un apóstrofe (`'`) a cualquier string cuyo primer carácter sea `=`, `+`, `-`, `@`, `\t` o `\r`.

---

### 2.5. Parámetro `rango` sin validar interpolado en URLs upstream
- **Severidad:** Media
- **Ubicación:** `app/(dashboard)/*/page.tsx`, `components/layout/ExportButton.tsx`, `lib/api/*.ts`
- **Evidencia concreta:**
  ```ts
  const rango = resolvedSearchParams?.rango || "30d";
  // ...
  fetch(`https://buyer-app.vercel.app/api/admin/ordenes/metricas?rango=${rango}`)
  ```
- **Riesgo/Impacto real:** Un usuario puede manipular `?rango=30d%26limit=999999` o enviar valores arbitrarios que se propagan sin filtro a los 4 microservicios (HTTP Parameter Pollution / comportamiento inesperado en queries SQL o agregaciones del backend).
- **Cómo corregirlo:** Validar contra una lista blanca estricta antes de usar `rango`:
  ```ts
  const VALID_RANGES = new Set(["7d", "30d", "mes_actual", "all"]);
  export function sanitizeRange(rango?: string): string {
    return rango && VALID_RANGES.has(rango) ? rango : "30d";
  }
  ```
  Y construir query params con `URLSearchParams` en lugar de template strings.

---

### 2.6. Ausencia de cabeceras de seguridad HTTP y `.gitignore` incompleto para archivos `.env`
- **Severidad:** Media
- **Ubicación:** `next.config.ts` (líneas 1–7) y `.gitignore` (línea 34)
- **Evidencia concreta:** `next.config.ts` exporta un objeto vacío sin `headers()`. `.gitignore` solo lista `.env`, omitiendo `.env.local`, `.env.development.local`, `.env.production.local`, etc.
- **Riesgo/Impacto real:** Falta protección básica contra clickjacking (`X-Frame-Options` / `frame-ancestors`), MIME sniffing (`X-Content-Type-Options: nosniff`) y política de `Referrer-Policy`. Además, crear un `.env.local` con secretos reales podría terminar commiteado por accidente.
- **Cómo corregirlo:** Configurar `headers()` en `next.config.ts` y actualizar `.gitignore` con `.env*.local` (y `.env.*` con excepción `!.env.example`).

---

### 2.7. Tipado inseguro (`any`) en claims de sesión y exposición completa de PII
- **Severidad:** Baja
- **Ubicación:** `proxy.ts` (línea 15), `components/usuarios/TopBuyersTable.tsx` (línea 41), `lib/utils/exportacionGlobal.ts`
- **Evidencia concreta:** `(sessionClaims?.metadata as any)?.rol` omite validación de estructura; `TopBuyersTable` imprime el `email` completo de compradores en la tabla y en el Excel exportado.
- **Riesgo/Impacto real:** Cualquier cambio en el shape del JWT de Clerk falla silenciosamente cayendo a `"invitado"`. Mostrar y exportar correos completos aumenta el impacto en caso de compromiso de una cuenta admin o fuga de reportes.
- **Cómo corregirlo:** Declarar `CustomJwtSessionClaims` en `types/globals.d.ts` según la documentación de Clerk y evaluar si el email completo es necesario o puede enmascararse (`m***@email.com`).

---

## 3. Patrones y anti-patrones de arquitectura/código

### 3.1. Anti-patrón crítico: Lógica de servidor (`lib/api/*`) ejecutada desde Client Component (`ExportButton`)
- **Severidad:** Crítica
- **Ubicación:** `components/layout/ExportButton.tsx` → `lib/utils/index.ts` → `lib/utils/*.ts` → `lib/api/*.ts`
- **Evidencia concreta:** `ExportButton.tsx` tiene `"use client"` y llama a `exportCurrentPage` / `exportAllPages`. Estas funciones importan directamente `lib/api/*`, donde todas las funciones evalúan `process.env.USE_REAL_API === "true"`.
- **Riesgo/Impacto real:** En Next.js, las variables de entorno sin prefijo `NEXT_PUBLIC_` son `undefined` en el bundle del navegador. En consecuencia, **incluso con `USE_REAL_API=true` en el servidor, todas las exportaciones a Excel descargan datos mock falsos**. Si se intentara "arreglar" usando `NEXT_PUBLIC_USE_REAL_API`, las peticiones `fetch` saldrían desde el navegador del usuario, chocando con CORS y haciendo imposible enviar `api-key` de forma segura.
- **Trade-off / Cómo corregirlo:** El cliente no debe conocer los endpoints internos ni armar el Excel. Mover la exportación a un Route Handler (`GET /api/export?tipo=general&rango=30d`) protegido por `auth()` + `rol === "ADMIN"` que genere el archivo en servidor y lo devuelva como descarga binaria (`Content-Disposition: attachment`).

---

### 3.2. Dependencia circular entre UI y utilidades de exportación
- **Severidad:** Alta
- **Ubicación:** `components/layout/ExportButton.tsx` (líneas 6, 94) ↔ `lib/utils/generalExport.ts` (línea 7) y los otros 6 archivos en `lib/utils/`
- **Evidencia concreta:** `ExportButton.tsx` importa `exportCurrentPage` / `exportAllPages` desde `@/lib/utils/index`, mientras que los 7 módulos de exportación importan `autoFitColumns` desde `@/components/layout/ExportButton`.
- **Riesgo/Impacto real:** Acoplamiento bidireccional entre capa de presentación (`"use client"`) y lógica de generación de reportes. Impide reutilizar los exportadores en un Route Handler de servidor sin arrastrar dependencias de React/Next client hooks (`usePathname`, `useSearchParams`).
- **Cómo corregirlo:** Extraer `autoFitColumns` a un módulo puro `lib/utils/excelHelpers.ts` sin imports de React ni componentes.

---

### 3.3. Desalineación con `API_CONTRACTS.md`, typo de variable de entorno y máscara de tipos con `any`
- **Severidad:** Alta
- **Ubicación:** `lib/api/overviewData.ts` (líneas 67–79), `lib/api/enviosData.ts` (línea 31), `components/overview/OverviewChart.tsx` (línea 19)
- **Evidencia concreta:**
  1. `API_CONTRACTS.md` (líneas 33–41 y 71–78) define que `/api/admin/ordenes/metricas` y `/api/admin/usuarios/activos` devuelven **arrays** (`[{ total, tendencia, revenue, tendenciaRevenue }]` y `[{ usuariosActivos, tendencia }]`). Sin embargo, `overviewData.ts` accede a `ordenes.total`, `ordenes.revenue`, `usuarios.total` (propiedades directas de objeto, y nombre de campo `total` en lugar de `usuariosActivos`).
  2. `lib/api/enviosData.ts:31` escribe `process.env.useRealApi === "true"` (camelCase) en lugar de `process.env.USE_REAL_API`. `getDistribucionEstados` **nunca** consultará la API real.
  3. `OverviewChart.tsx:19` declara `data: { nombre: string; revenue: number }[]`, pero `<XAxis dataKey="fecha" />` y `getRevenueData()` devuelve `{ fecha, revenue }`. `npx tsc --noEmit` no lo detecta porque `res.json()` retorna `Promise<any>`, contaminando el tipo de retorno inferido de `getRevenueData()`.
- **Riesgo/Impacto real:** Al activar `USE_REAL_API=true`, el resumen general mostrará `undefined` / fallará en `toLocaleString()`, y el gráfico de estados de envío seguirá mostrando datos ficticios sin alertar al equipo.
- **Cómo corregirlo:** Tipar explícitamente todas las funciones de `lib/api/*` (nunca confiar en el retorno `any` de `res.json()`), validar payloads con `zod` en el boundary de red y corregir `USE_REAL_API` en `enviosData.ts`.

---

### 3.4. Manejo de errores destructivo: fallbacks silenciosos indistinguibles de datos reales
- **Severidad:** Media
- **Ubicación:** Todos los bloques `catch` en `lib/api/*.ts` y ausencia de `app/(dashboard)/error.tsx`
- **Evidencia concreta:** Ante cualquier error de red o HTTP 500, `lib/api/*` captura la excepción (en 5 de los 6 archivos ni siquiera hace `console.error`, dejando la variable `error` sin usar) y retorna `{ totalOrdenes: { valor: 0, ... } }` o `[]`.
- **Riesgo/Impacto real:** Si un microservicio cae, el dashboard muestra `$0` en ingresos o `0` órdenes canceladas sin ningún indicador de error. En un panel de analítica ejecutiva, confundir "error de sistema" con "cero operacional" lleva a malas decisiones de negocio.
- **Cómo corregirlo:** Propagar los errores en `lib/api/*` (con logging estructurado en servidor) y crear `app/(dashboard)/error.tsx` para mostrar un mensaje claro de fallo parcial/total con botón de reintento (`reset()`).

---

### 3.5. Duplicación de lógica de rangos y boilerplate `fetch`
- **Severidad:** Media
- **Ubicación:** `app/(dashboard)/general/page.tsx`, `transacciones/page.tsx`, `usuarios/page.tsx`, `envios/page.tsx`, `calificaciones/page.tsx` y `lib/api/*.ts`
- **Evidencia concreta:** Cada página repite cadenas `if (rango === "7d") ... if (rango === "mes_actual") ...` para armar títulos de gráficos y tarjetas (incluso `general/page.tsx:9` importa `getDateRangeLabel` y no lo usa). Los 6 archivos de `lib/api/` duplican 22 veces el mismo esqueleto `useRealApi` + `try/fetch/catch`.
- **Cómo corregirlo:** Centralizar un diccionario de etiquetas por rango en `lib/utils.ts` y un helper único para peticiones a los microservicios.

---

### 3.6. Código muerto y peticiones desperdiciadas
- **Severidad:** Baja
- **Ubicación:** `proxy.ts` (líneas 4–6), `lib/utils/exportacionGlobal.ts` (líneas 25, 31)
- **Evidencia concreta:** `proxy.ts` instancia `clerkClient` sin usarlo. `exportacionGlobal.ts` ejecuta `getRevenueAcumuladoData(rango)` y `getCalificacionesKPIs(rango)` dentro del `Promise.all` y nunca utiliza `revenueAcumulado` ni `calificacionesKpis` para construir ninguna hoja del Excel.
- **Cómo corregirlo:** Eliminar `clerkClient` de `proxy.ts` y remover las llamadas no utilizadas (o agregar las hojas faltantes si eran parte del requerimiento).

---

### 3.7. Decisiones de diseño acertadas (qué conservar)
- **Uso de Server Components + `Promise.all`:** Las páginas del dashboard resuelven sus 3–4 fuentes de datos en paralelo en el servidor, evitando waterfalls de cliente.
- **Estado de filtro `rango` en URL (`searchParams`):** Permite compartir vistas filtradas, recargar sin perder estado y aprovechar el renderizado en servidor.
- **Uso de `loading.tsx` y `proxy.ts`:** Adecuado a las convenciones oficiales de Next.js 16.

---

## 4. Rendimiento, escalabilidad y mantenibilidad

### 4.1. Exportación global solicita `limit=-1` sin paginación ni límites
- **Severidad:** Alta
- **Ubicación:** `lib/utils/exportacionGlobal.ts` (línea 39) y `lib/utils/transaccionesExport.ts` (línea 15)
- **Evidencia concreta:** Ambas funciones invocan `getUltimasOrdenes(rango, -1)`, que envía `?limit=-1` al endpoint `/api/admin/ordenes/ultimas`.
- **Riesgo/Impacto real:** Si el backend interpreta `-1` como "todas las filas", a medida que crezca el volumen de órdenes provocará timeouts en funciones serverless de Vercel, picos de memoria al serializar JSON/XLSX y bloqueo del hilo principal si se ejecuta en el navegador.
- **Cómo corregirlo:** Definir un límite máximo acotado o paginación por lotes en el Route Handler de exportación en servidor.

---

### 4.2. Falta de timeouts y estrategia explícita de caché/revalidación en `fetch`
- **Severidad:** Alta
- **Ubicación:** Todas las llamadas `fetch` en `lib/api/*.ts`
- **Evidencia concreta:** Ningún `fetch` define `signal: AbortSignal.timeout(...)` ni opciones `next: { revalidate }` / `cache`. Además, los mocks incluyen `setTimeout` artificiales de `500ms`–`800ms`.
- **Riesgo/Impacto real:** Si uno de los 4 microservicios externos queda colgado o lento, el `Promise.all` de la página bloqueará el renderizado SSR hasta alcanzar el timeout de la plataforma. Asimismo, sin una política de `revalidate` para métricas agregadas, cada navegación golpea los 4 backends en tiempo real.
- **Cómo corregirlo:** Agregar `signal: AbortSignal.timeout(5000)` en el cliente HTTP centralizado y definir `next: { revalidate: 60 }` (o según SLA de frescura de cada métrica).

---

### 4.3. Bundle cliente inflado por `xlsx` en el layout global del dashboard
- **Severidad:** Media
- **Ubicación:** `app/(dashboard)/layout.tsx` → `components/layout/ExportButton.tsx`
- **Evidencia concreta:** `ExportButton` se monta en el header de todas las rutas del dashboard e importa estáticamente `@/lib/utils/index` → `xlsx`.
- **Riesgo/Impacto real:** Todo usuario que entra al dashboard descarga y parsea la librería `xlsx` completa en el bundle inicial de JavaScript, aunque nunca exporte un reporte.
- **Cómo corregirlo:** Se resuelve automáticamente al mover la exportación a un Route Handler de servidor (`/api/export`).

---

### 4.4. Pipeline de calidad roto (`eslint` con 22 errores) y ausencia total de pruebas
- **Severidad:** Media
- **Ubicación:** Todo el proyecto; `package.json` (sin script `test`)
- **Evidencia concreta:**
  - `npm run lint` falla con **exit code 1**: **46 problemas (22 errores, 24 warnings)**, mayormente `@typescript-eslint/no-explicit-any` en componentes de gráficos/tablas y `proxy.ts`, además de variables sin usar en `lib/api/*.ts`.
  - `npx tsc --noEmit` pasa con exit 0 únicamente porque la proliferación de `any` desactiva la verificación real de tipos.
  - No existe ningún archivo de test (`.test.ts` / `.spec.ts`) ni framework de pruebas configurado.
- **Riesgo/Impacto real:** Alta fragilidad ante cambios; imposibilidad de detectar regresiones de contratos, bugs de autorización o fallos de formato antes de desplegar.
- **Cómo corregirlo:** Corregir los 22 errores de ESLint definiendo interfaces estrictas para props y DTOs, y configurar Vitest para cubrir al menos: lógica de `proxy.ts`, validación de `rango` y adaptadores de `lib/api/*`.

---

## 5. Plan de acción priorizado

### Fase 1: Quick Wins (Alto impacto, bajo esfuerzo — 1 a 2 horas)
1. **Cerrar el bypass en `proxy.ts`:** Reemplazar `!req.url.includes("/unauthorized")` por `req.nextUrl.pathname !== "/unauthorized"`, eliminar `clerkClient` sin usar y tipar `sessionClaims`.
2. **Corregir `enviosData.ts`:** Cambiar `process.env.useRealApi` a `process.env.USE_REAL_API` en `getDistribucionEstados`.
3. **Validar `rango` y `res.ok`:** Crear `sanitizeRange()` con whitelist (`7d`, `30d`, `mes_actual`, `all`) y verificar `res.ok` en `overviewData.ts` antes de llamar a `.json()`.
4. **Endurecer `.gitignore` y `next.config.ts`:** Ignorar `.env*.local` y añadir cabeceras de seguridad (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).
5. **Dejar `npm run lint` en verde:** Reemplazar los `any` en `components/*` y `lib/*` por interfaces concretas (corrigiendo de paso `OverviewChartProps` en `OverviewChart.tsx`).

### Fase 2: Cambios Estructurales (1 a 3 días)
1. **Migrar la exportación Excel al servidor (`/api/export`):**
   - Romper la dependencia circular moviendo `autoFitColumns` a `lib/utils/excelHelpers.ts`.
   - Reemplazar `xlsx@0.18.5` por `exceljs` en un Route Handler autenticado (`auth()` + `rol === "ADMIN"`), sanitizando fórmulas (`=`, `+`, `-`, `@`) y eliminando `limit=-1`.
   - Esto corrige simultáneamente el bug de `USE_REAL_API` en cliente, el CVE de `xlsx` y el peso del bundle cliente.
2. **Capa de acceso a datos unificada (`lib/api/client.ts`):**
   - Centralizar URLs base y `api-key` en variables de entorno de servidor.
   - Añadir `AbortSignal.timeout(5000)`, política explícita de `revalidate`, y validación de schemas con `zod` contra `API_CONTRACTS.md` (corrigiendo el mismatch array vs. objeto en `overviewData.ts`).
   - Eliminar `catch` silenciosos y agregar `app/(dashboard)/error.tsx`.
3. **Defensa en profundidad y pruebas:**
   - Añadir `requireAdmin()` en `app/(dashboard)/layout.tsx` / capa de datos.
   - Incorporar Vitest con tests sobre `proxy.ts`, adaptadores de API y sanitización de rangos/exportaciones.

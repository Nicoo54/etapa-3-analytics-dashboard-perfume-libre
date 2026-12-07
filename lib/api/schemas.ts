import { z } from "zod";

const singleOrArray = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.union([itemSchema, z.array(itemSchema).min(1)]);

// 1. Overview
export const ordenesMetricasSchema = singleOrArray(
  z.object({
    total: z.number(),
    tendencia: z.number().nullable(),
    revenue: z.number(),
    tendenciaRevenue: z.number().nullable(),
  }),
);

export const usuariosActivosSchema = singleOrArray(
  z.object({
    usuariosActivos: z.number().optional(),
    total: z.number().optional(),
    tendencia: z.number().nullable(),
  }),
);

export const calificacionPromedioSchema = singleOrArray(
  z.object({
    promedio: z.number(),
  }),
);

export const revenueSerieTemporalSchema = z.array(
  z.object({
    fecha: z.string(),
    revenue: z.number(),
  }),
);

export const ordenesPorEstadoSchema = z.union([
  z.array(
    z.object({
      estado: z.string(),
      cantidad: z.number(),
    }),
  ),
  z.record(z.string(), z.number()),
]);

// 2. Transacciones
export const transaccionesKpisSchema = singleOrArray(
  z.object({
    ticketPromedio: z.number(),
    tasaConversion: z.number(),
    ordenesCanceladas: z.number(),
  }),
);

export const revenueAcumuladoSchema = z.array(
  z.object({
    fecha: z.string(),
    acumulado: z.number(),
  }),
);

export const ordenesPorDiaSchema = z.array(
  z.object({
    fecha: z.string(),
    ordenes: z.number(),
  }),
);

export const ultimasOrdenesSchema = z.array(
  z.object({
    id: z.string(),
    cliente: z.string(),
    fecha: z.string(),
    monto: z.number(),
    estado: z.string(),
  }),
);

// 3. Productos
export const productosKpisSchema = singleOrArray(
  z.object({
    total: z.number(),
    activos: z.number(),
    pausados: z.number(),
  }),
);

export const topProductosSchema = z.array(
  z.object({
    titulo: z.string(),
    vendidas: z.number(),
  }),
);

export const distribucionCategoriasSchema = z.array(
  z.object({
    categoria: z.string(),
    cantidad: z.number(),
  }),
);

export const ultimosProductosSchema = z.array(
  z.object({
    producto_id: z.number(),
    titulo: z.string(),
    precio: z.number(),
    stock: z.number(),
    estado: z.string(),
  }),
);

// 4. Usuarios
export const usuariosKpisSchema = singleOrArray(
  z.object({
    totalUsuarios: z.number(),
    nuevosUsuarios: z.number().optional(),
    ltv: z.number().optional(),
    compradoresRecurrentes: z.number(),
  }),
);

export const crecimientoUsuariosSchema = z.array(
  z.object({
    fecha: z.string(),
    usuarios: z.number(),
  }),
);

export const rolesComparisonSchema = z.array(
  z.object({
    fecha: z.string(),
    compradores: z.number(),
    vendedores: z.number(),
  }),
);

export const topCompradoresSchema = z.array(
  z.object({
    id: z.string(),
    nombre: z.string(),
    email: z.string(),
    ordenes: z.number(),
    gastado: z.number(),
  }),
);

// 5. Envíos
export const enviosKpisSchema = singleOrArray(
  z.object({
    enTransito: z.number(),
    entregados: z.number(),
    tiempoPromedio: z.number(),
  }),
);

export const distribucionEstadosEnvioSchema = z.array(
  z.object({
    estado: z.string(),
    cantidad: z.number(),
  }),
);

export const enviosPorOperadorSchema = z.array(
  z.object({
    operador: z.string(),
    envios: z.number(),
  }),
);

export const volumenEnviosDiaSchema = z.array(
  z.object({
    fecha: z.string(),
    despachados: z.number(),
  }),
);

// 6. Calificaciones
export const calificacionesKpisSchema = singleOrArray(
  z.object({
    promedioResenas: z.number(),
    totalResenas: z.number(),
    reportesPendientes: z.number(),
  }),
);

export const distribucionCalificacionesSchema = z.array(
  z.object({
    estrellas: z.number(),
    cantidad: z.number(),
  }),
);

export const evolucionPromedioSchema = z.array(
  z.object({
    mes: z.string(),
    promedio: z.number(),
  }),
);

export const vendedoresEnRiesgoSchema = z.array(
  z.object({
    id: z.string(),
    nombre: z.string(),
    promedio: z.number(),
    resenas: z.number(),
  }),
);

export const ESTADOS_ORDEN = [
  "PENDIENTE",
  "PAGADO",
  "PREPARANDO",
  "EN_TRANSITO",
  "ENTREGADO",
  "CANCELADO",
] as const;

export type EstadoOrden = (typeof ESTADOS_ORDEN)[number];

export const ROLES_USUARIO = ["USER", "ADMIN"] as const;
export type RolUsuario = (typeof ROLES_USUARIO)[number];

export const ESTADO_ORDEN_LABELS: Record<EstadoOrden, string> = {
  PENDIENTE: "Pendiente de Pago",
  PAGADO: "Pagado",
  PREPARANDO: "En Preparación",
  EN_TRANSITO: "En Camino",
  ENTREGADO: "Entregado",
  CANCELADO: "Cancelado",
};

const ESTADO_ORDEN_SET = new Set<string>(ESTADOS_ORDEN);

/**
 * Normaliza cualquier estado proveniente de Buyer App, Shipping App o mocks
 * al enum central `EstadoOrden`, replicando la lógica de `normalizarEstadoEnvio`.
 */
export function normalizarEstadoOrden(estado: string): EstadoOrden {
  const normalized = estado
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s-]+/g, "_");

  if (ESTADO_ORDEN_SET.has(normalized)) {
    return normalized as EstadoOrden;
  }

  if (
    normalized.includes("TRANSIT") ||
    normalized.includes("VIAJE") ||
    normalized.includes("CAMINO") ||
    normalized.includes("EN_CURSO")
  ) {
    return "EN_TRANSITO";
  }

  if (
    normalized.includes("ENTREG") ||
    normalized.includes("DELIVER") ||
    normalized.includes("COMPLETAD")
  ) {
    return "ENTREGADO";
  }

  if (normalized.includes("PREPAR") || normalized.includes("EMPAQ")) {
    return "PREPARANDO";
  }

  if (normalized.includes("CANCEL") || normalized.includes("REJECT")) {
    return "CANCELADO";
  }

  if (normalized.includes("PAG") || normalized.includes("APPROV")) {
    return "PAGADO";
  }

  return "PENDIENTE";
}

export function obtenerLabelEstado(estado: string): string {
  return ESTADO_ORDEN_LABELS[normalizarEstadoOrden(estado)];
}

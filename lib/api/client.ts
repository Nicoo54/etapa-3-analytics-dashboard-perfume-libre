import { z } from "zod";

export type UpstreamService = "buyer" | "seller" | "shipping" | "feedback";

const urlSchema = z.string().trim().url();
const keySchema = z.string().trim().min(1);

const SERVICE_ENV_MAP: Record<
  UpstreamService,
  { urlVar: string; keyVar: string; label: string }
> = {
  buyer: {
    urlVar: "BUYER_API_URL",
    keyVar: "BUYER_API_KEY",
    label: "Buyer App",
  },
  seller: {
    urlVar: "SELLER_API_URL",
    keyVar: "SELLER_API_KEY",
    label: "Seller App",
  },
  shipping: {
    urlVar: "SHIPPING_API_URL",
    keyVar: "SHIPPING_API_KEY",
    label: "Shipping API",
  },
  feedback: {
    urlVar: "FEEDBACK_API_URL",
    keyVar: "FEEDBACK_API_KEY",
    label: "Feedback App",
  },
};

function normalizeServiceBaseUrl(rawUrl: string): string {
  return rawUrl.replace(/\/+$/, "").replace(/\/api$/i, "");
}

function getServiceConfig(service: UpstreamService): {
  baseUrl: string;
  apiKey: string;
} {
  const meta = SERVICE_ENV_MAP[service];
  const parsedUrl = urlSchema.safeParse(process.env[meta.urlVar]);
  if (!parsedUrl.success) {
    throw new Error(
      `Configuración inválida para ${meta.label}: falta o es inválida la variable ${meta.urlVar}.`,
    );
  }

  const parsedKey = keySchema.safeParse(process.env[meta.keyVar]);
  if (!parsedKey.success) {
    throw new Error(
      `Configuración inválida para ${meta.label}: falta la variable ${meta.keyVar}.`,
    );
  }

  return {
    baseUrl: normalizeServiceBaseUrl(parsedUrl.data),
    apiKey: parsedKey.data,
  };
}

export interface FetchAdminApiOptions<T> {
  schema: z.ZodType<T>;
  revalidate?: number;
  timeoutMs?: number;
}

export async function fetchAdminApi<T>(
  service: UpstreamService,
  path: string,
  params: Record<string, string | number | undefined> | undefined,
  options: FetchAdminApiOptions<T>,
): Promise<T> {
  const { baseUrl, apiKey } = getServiceConfig(service);
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${baseUrl}${cleanPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const headers: Record<string, string> = {
    "x-api-key": apiKey,
  };

  const res = await fetch(url.toString(), {
    headers,
    signal: AbortSignal.timeout(options.timeoutMs ?? 5000),
    next: { revalidate: options.revalidate ?? 60 },
  });

  if (!res.ok) {
    const message = `Error en servicio ${service} (${path}): HTTP ${res.status}`;
    console.error(message);
    throw new Error(message);
  }

  const raw: unknown = await res.json();
  const parsed = options.schema.safeParse(raw);

  if (!parsed.success) {
    const message = `Contrato inválido en ${service} (${path}): ${parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join(", ")}`;
    console.error(message);
    throw new Error(message);
  }

  return parsed.data;
}

export function unwrapSingle<T>(data: T | T[]): T {
  if (Array.isArray(data)) {
    if (data.length === 0) {
      throw new Error("Respuesta vacía inesperada del servicio upstream");
    }
    return data[0];
  }
  return data;
}

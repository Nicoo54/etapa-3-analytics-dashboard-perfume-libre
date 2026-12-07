export type UpstreamService = "buyer" | "seller" | "shipping" | "feedback";

const SERVICE_BASE_URLS: Record<UpstreamService, string> = {
  buyer: process.env.BUYER_API_URL || "https://buyer-app.vercel.app",
  seller: process.env.SELLER_API_URL || "https://seller-app.vercel.app",
  shipping: process.env.SHIPPING_API_URL || "https://shipping-app.vercel.app",
  feedback: process.env.FEEDBACK_API_URL || "https://feedback-app.vercel.app",
};

export interface FetchAdminApiOptions {
  revalidate?: number;
  timeoutMs?: number;
}

export async function fetchAdminApi<T>(
  service: UpstreamService,
  path: string,
  params?: Record<string, string | number | undefined>,
  options: FetchAdminApiOptions = {},
): Promise<T> {
  const url = new URL(path, SERVICE_BASE_URLS[service]);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const headers: Record<string, string> = {};
  if (process.env.ADMIN_API_KEY) {
    headers["api-key"] = process.env.ADMIN_API_KEY;
  }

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

  return (await res.json()) as T;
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

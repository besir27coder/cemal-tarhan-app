import Constants from "expo-constants";
import type { Catalog, CartLine, CheckoutInfo } from "./types";

export const API_BASE: string = (Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined)?.apiBaseUrl ?? "https://cemaltarhan.com";

export async function fetchCatalog(signal?: AbortSignal): Promise<Catalog> {
  const res = await fetch(`${API_BASE}/api/app/catalog`, { signal, headers: { Accept: "application/json" } });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body || body.error) throw new Error(body?.error ?? "Katalog yüklenemedi. İnternet bağlantınızı kontrol edin.");
  return body as Catalog;
}

export type PlacedOrder = { no: string; total: number; subtotal: number; discount: number; kargo: number; fee: number };

/** Cash on delivery order. The server re-reads prices and stock; app totals are only a preview. */
export async function placeOrder(input: { items: CartLine[]; info: CheckoutInfo; checkoutKey: string }): Promise<PlacedOrder> {
  const res = await fetch(`${API_BASE}/api/app/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      checkoutKey: input.checkoutKey,
      method: "kapida",
      info: { ...input.info, tel: input.info.tel.replace(/\s/g, "") },
      items: input.items.map((line) => ({ id: line.productId, size: line.size })),
    }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.no) throw new Error(body?.error ?? "Sipariş gönderilemedi, lütfen tekrar deneyin.");
  return body as PlacedOrder;
}

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { fetchCatalog } from "./api";
import type { CartLine, Catalog, Product } from "./types";

const CART_KEY = "ct-app-cart-v1";
const FAV_KEY = "ct-app-favorites-v1";
const CATALOG_KEY = "ct-app-catalog-v1";

type Store = {
  catalog: Catalog | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  product: (id: string) => Product | undefined;
  cart: CartLine[];
  addToCart: (productId: string, size: number) => CartLine;
  removeFromCart: (lineId: string) => void;
  clearCart: () => void;
  favorites: string[];
  toggleFavorite: (productId: string) => boolean;
  isFavorite: (productId: string) => boolean;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const fresh = await fetchCatalog();
      setCatalog(fresh);
      setError(null);
      AsyncStorage.setItem(CATALOG_KEY, JSON.stringify(fresh)).catch(() => {});
    } catch (e) {
      setError(e instanceof Error ? e.message : "Katalog yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Restore cart, favorites and the last catalog (shown instantly, then refreshed from the server).
  useEffect(() => {
    (async () => {
      const [c, f, k] = await Promise.all([AsyncStorage.getItem(CART_KEY), AsyncStorage.getItem(FAV_KEY), AsyncStorage.getItem(CATALOG_KEY)]);
      try { if (c) setCart(JSON.parse(c)); } catch {}
      try { if (f) setFavorites(JSON.parse(f)); } catch {}
      try { if (k) setCatalog(JSON.parse(k)); } catch {}
      setHydrated(true);
      refresh();
    })();
  }, [refresh]);

  useEffect(() => { if (hydrated) AsyncStorage.setItem(CART_KEY, JSON.stringify(cart)).catch(() => {}); }, [cart, hydrated]);
  useEffect(() => { if (hydrated) AsyncStorage.setItem(FAV_KEY, JSON.stringify(favorites)).catch(() => {}); }, [favorites, hydrated]);

  // Drop cart lines whose product or size is no longer sold.
  useEffect(() => {
    if (!catalog) return;
    setCart((lines) => lines.filter((line) => catalog.products.some((p) => p.id === line.productId && p.sizes.includes(line.size))));
  }, [catalog]);

  const value = useMemo<Store>(() => ({
    catalog, loading, error, refresh,
    product: (id) => catalog?.products.find((p) => p.id === id),
    cart,
    addToCart: (productId, size) => {
      const line = { lineId: `${productId}-${size}-${Date.now()}`, productId, size };
      setCart((lines) => [...lines, line]);
      return line;
    },
    removeFromCart: (lineId) => setCart((lines) => lines.filter((l) => l.lineId !== lineId)),
    clearCart: () => setCart([]),
    favorites,
    toggleFavorite: (productId) => {
      const next = !favorites.includes(productId);
      setFavorites((list) => (next ? [productId, ...list] : list.filter((id) => id !== productId)));
      return next;
    },
    isFavorite: (productId) => favorites.includes(productId),
  }), [catalog, loading, error, refresh, cart, favorites]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}

/** Cart lines joined with live catalog prices, plus the same totals the website shows. */
export function useCartSummary() {
  const { cart, catalog } = useStore();
  return useMemo(() => {
    const lines = cart.flatMap((line) => {
      const product = catalog?.products.find((p) => p.id === line.productId);
      return product ? [{ ...line, product }] : [];
    });
    const pricing = catalog?.pricing;
    const subtotal = lines.reduce((sum, l) => sum + l.product.price, 0);
    const discount = pricing && subtotal > pricing.cartDiscountThreshold ? pricing.cartDiscountAmount : 0;
    const shipping = !pricing || !lines.length ? 0 : subtotal >= pricing.freeShippingThreshold ? 0 : pricing.shippingFee;
    const codFee = pricing && lines.length ? pricing.cashOnDeliveryFee : 0;
    return { lines, subtotal, discount, shipping, codFee, total: subtotal - discount + shipping + codFee, pricing };
  }, [cart, catalog]);
}

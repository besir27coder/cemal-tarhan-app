export const tl = (value: number) => `${value.toLocaleString("tr-TR")} ₺`;

export const discountPercent = (basePrice: number, salePrice: number | null) =>
  salePrice !== null && salePrice < basePrice ? Math.round(((basePrice - salePrice) / basePrice) * 100) : null;

export const audience = (cat: string) => (cat === "bayan" ? "Kadın" : cat === "cocuk" ? "Çocuk" : "Erkek");

export const slugify = (name: string) =>
  name.toLocaleLowerCase("tr-TR").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/\s+/g, "-");

/** Same categories as the website; only paths that have products are shown. */
export const CATEGORY_TREE = [
  { id: "erkek", name: "Erkek", subs: ["CT Premium", "Spor", "Günlük", "Deri", "Krampon", "Bot", "Terlik", "Ceket"] },
  { id: "bayan", name: "Kadın", subs: ["Spor", "Topuklu", "Bot", "Babet", "Günlük", "Terlik"] },
  { id: "cocuk", name: "Çocuk", subs: ["Spor", "Günlük", "Bot", "Çarık", "Terlik"] },
] as const;

export const imageFor = (product: { image: string; imageVariants: Record<string, string> }, size: "small" | "medium" | "large" = "medium") =>
  product.imageVariants[size] ?? product.image;

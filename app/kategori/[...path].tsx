import { Stack, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { ProductGrid } from "@/components/ProductGrid";
import { Empty } from "@/components/ui";
import { CATEGORY_TREE, slugify } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function CategoryScreen() {
  const { path } = useLocalSearchParams<{ path: string[] }>();
  const parts = Array.isArray(path) ? path : String(path ?? "").split("/");
  const [cat, sub] = parts;
  const { catalog } = useStore();
  const category = CATEGORY_TREE.find((c) => c.id === cat);
  const subName = category?.subs.find((s) => slugify(s) === sub);
  const title = subName ? `${category?.name} ${subName}` : category?.name ?? "Kategori";
  const list = useMemo(() => (catalog?.products ?? []).filter((p) => p.cat === cat && (!sub || slugify(p.sub) === sub)), [catalog, cat, sub]);
  return (
    <>
      <Stack.Screen options={{ title }} />
      <ProductGrid products={list} empty={<Empty icon="pricetags-outline" title="Bu kategoride şu an ürün yok" text="Yeni modeller çok yakında." />} />
    </>
  );
}

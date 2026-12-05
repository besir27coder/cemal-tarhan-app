import { router } from "expo-router";
import { ProductGrid } from "@/components/ProductGrid";
import { Button, Empty } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function Favorites() {
  const { favorites, product } = useStore();
  const list = favorites.map(product).filter((p): p is NonNullable<typeof p> => p !== undefined);
  return (
    <ProductGrid products={list} empty={
      <Empty icon="heart-outline" title="Favoriniz yok" text="Beğendiğiniz modellerdeki kalbe dokunun, burada saklayalım.">
        <Button title="Modelleri keşfet" onPress={() => router.navigate("/")} />
      </Empty>
    } />
  );
}

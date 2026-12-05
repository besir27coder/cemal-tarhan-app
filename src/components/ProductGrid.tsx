import { FlatList, RefreshControl, StyleSheet, View, useWindowDimensions, type ListRenderItem } from "react-native";
import type { ReactElement } from "react";
import { ProductCard } from "./ProductCard";
import type { Product } from "@/lib/types";
import { useStore } from "@/lib/store";

const GAP = 14;
const PAD = 16;

export function ProductGrid({ products, header, empty }: { products: Product[]; header?: ReactElement; empty?: ReactElement }) {
  const { width } = useWindowDimensions();
  const { loading, refresh } = useStore();
  const columns = width >= 700 ? 3 : 2;
  const cardWidth = (width - PAD * 2 - GAP * (columns - 1)) / columns;
  const render: ListRenderItem<Product> = ({ item }) => <ProductCard product={item} width={cardWidth} />;
  return (
    <FlatList key={columns} data={products} numColumns={columns} keyExtractor={(p) => p.id} renderItem={render}
      columnWrapperStyle={{ gap: GAP }} contentContainerStyle={styles.content} ItemSeparatorComponent={() => <View style={{ height: 22 }} />}
      ListHeaderComponent={header} ListEmptyComponent={empty}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />} />
  );
}

const styles = StyleSheet.create({ content: { paddingHorizontal: PAD, paddingBottom: 32 } });

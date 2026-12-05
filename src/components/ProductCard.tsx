import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Price } from "./Price";
import { imageFor } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { colors, radius } from "@/lib/theme";

export function ProductCard({ product, width }: { product: Product; width: number }) {
  const { isFavorite, toggleFavorite } = useStore();
  const fav = isFavorite(product.id);
  const soldOut = product.sizes.length === 0;
  return (
    <Pressable style={{ width }} accessibilityRole="button" accessibilityLabel={`${product.name}, ürün sayfasını aç`}
      onPress={() => router.push({ pathname: "/urun/[id]", params: { id: product.id } })}>
        <View style={[styles.imageBox, { height: width * 1.15 }]}>
          <Image source={imageFor(product)} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} accessibilityLabel={product.imageAlt} />
          {(!!product.badge?.trim() || product.isNew || soldOut) && (
            <Text style={[styles.badge, soldOut && { backgroundColor: colors.muted }]}>{soldOut ? "TÜKENDİ" : product.badge?.trim() || "YENİ"}</Text>
          )}
          <Pressable hitSlop={10} accessibilityLabel={fav ? "Favorilerden çıkar" : "Favorilere ekle"}
            onPress={() => { Haptics.selectionAsync().catch(() => {}); toggleFavorite(product.id); }} style={styles.heart}>
            <Ionicons name={fav ? "heart" : "heart-outline"} size={18} color={fav ? colors.sale : colors.ink} />
          </Pressable>
        </View>
        <Text style={styles.meta}>{product.sizes.length ? `${product.sizes.length} beden` : "Stok yok"}</Text>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <Price price={product.price} basePrice={product.basePrice} salePrice={product.salePrice} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  imageBox: { borderRadius: radius.md, overflow: "hidden", backgroundColor: colors.soft, marginBottom: 8 },
  badge: { position: "absolute", left: 8, top: 8, backgroundColor: colors.black, color: colors.white, fontSize: 10, fontWeight: "800", paddingHorizontal: 7, paddingVertical: 3, borderRadius: 4, overflow: "hidden", letterSpacing: 0.5 },
  heart: { position: "absolute", right: 8, top: 8, width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.92)", alignItems: "center", justifyContent: "center" },
  meta: { fontSize: 11, color: colors.muted, marginBottom: 2 },
  name: { fontSize: 14, fontWeight: "600", color: colors.ink, marginBottom: 4, minHeight: 36 },
});

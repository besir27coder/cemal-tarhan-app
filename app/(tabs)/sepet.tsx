import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Empty, Row } from "@/components/ui";
import { imageFor, tl } from "@/lib/format";
import { useCartSummary, useStore } from "@/lib/store";
import { colors, radius } from "@/lib/theme";

export default function Cart() {
  const { removeFromCart } = useStore();
  const { lines, subtotal, discount, shipping, pricing } = useCartSummary();
  if (!lines.length) {
    return <Empty icon="bag-outline" title="Sepetiniz boş" text="Beğendiğiniz modeli ve numaranızı seçip sepete ekleyin."><Button title="Alışverişe başla" onPress={() => router.navigate("/")} /></Empty>;
  }
  const toFree = pricing ? pricing.freeShippingThreshold - subtotal : 0;
  return (
    <View style={{ flex: 1 }}>
      <FlatList data={lines} keyExtractor={(l) => l.lineId} contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={toFree > 0 ? <Text style={styles.hint}>Kargonun ücretsiz olması için {tl(toFree)} daha ekleyin.</Text> : <Text style={[styles.hint, { color: colors.success }]}>Kargo ücretsiz.</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.line} onPress={() => router.push({ pathname: "/urun/[id]", params: { id: item.productId } })}>
            <Image source={imageFor(item.product, "small")} style={styles.thumb} contentFit="cover" />
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={2}>{item.product.name}</Text>
              <Text style={styles.meta}>Numara: {item.size}</Text>
              <Text style={styles.price}>{tl(item.product.price)}</Text>
            </View>
            <Pressable hitSlop={10} accessibilityLabel={`${item.product.name}, ${item.size} numarayı sepetten kaldır`} onPress={() => removeFromCart(item.lineId)}>
              <Ionicons name="trash-outline" size={20} color={colors.muted} />
            </Pressable>
          </Pressable>
        )} />
      <View style={styles.footer}>
        <Row label="Ara toplam" value={tl(subtotal)} />
        {discount > 0 && <Row label="Sepet indirimi" value={`−${tl(discount)}`} tone="sale" />}
        <Row label="Kargo" value={shipping ? tl(shipping) : "Ücretsiz"} />
        <Row label="Toplam" value={tl(subtotal - discount + shipping)} strong />
        <Button title="Ödemeye geç" icon="lock-closed-outline" onPress={() => router.push("/odeme")} style={{ marginTop: 10 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 13, color: colors.muted, backgroundColor: colors.soft, padding: 12, borderRadius: radius.sm, overflow: "hidden" },
  line: { flexDirection: "row", gap: 12, alignItems: "center", borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: 10 },
  thumb: { width: 72, height: 84, borderRadius: radius.sm, backgroundColor: colors.soft },
  name: { fontSize: 14, fontWeight: "700", color: colors.ink },
  meta: { fontSize: 12, color: colors.muted, marginTop: 4 },
  price: { fontSize: 15, fontWeight: "800", color: colors.ink, marginTop: 6 },
  footer: { borderTopWidth: 1, borderTopColor: colors.line, padding: 16, paddingBottom: 20, backgroundColor: colors.white },
});

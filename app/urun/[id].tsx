import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useRef, useState, type ComponentProps } from "react";
import { Alert, FlatList, Pressable, ScrollView, Share, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Price } from "@/components/Price";
import { Button, Empty } from "@/components/ui";
import { audience, tl } from "@/lib/format";
import { useStore } from "@/lib/store";
import { colors, radius } from "@/lib/theme";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { product, addToCart, cart, isFavorite, toggleFavorite, catalog } = useStore();
  const p = product(String(id));
  const { width } = useWindowDimensions();
  const [size, setSize] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const gallery = useRef<FlatList>(null);

  if (!p) return <Empty icon="alert-circle-outline" title="Bu ürün artık satışta değil" text="Diğer modellerimize göz atabilirsiniz."><Button title="Mağazaya dön" onPress={() => router.navigate("/")} /></Empty>;

  const images = p.gallery.length ? p.gallery.map((g) => g.variants.large ?? g.src) : [p.image];
  const allSizes = p.stock.length ? p.stock.map((s) => s.size) : p.sizes;
  const fav = isFavorite(p.id);

  const add = () => {
    if (!size) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}); Alert.alert("Numara seçin", "Sepete eklemeden önce ayakkabı numaranızı seçin."); return; }
    const quantity = p.stock.find((s) => s.size === size)?.quantity;
    const inCart = cart.filter((l) => l.productId === p.id && l.size === size).length;
    if (quantity !== null && quantity !== undefined && inCart >= quantity) { Alert.alert("Stok yetersiz", "Bu numarada yeterli stok yok."); return; }
    addToCart(p.id, size);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    Alert.alert("Sepete eklendi", `${p.name} · ${size} numara`, [
      { text: "Alışverişe devam", style: "cancel" },
      { text: "Sepete git", onPress: () => router.navigate("/sepet") },
    ]);
  };

  return (
    <SafeAreaView edges={["bottom"]} style={{ flex: 1, backgroundColor: colors.white }}>
      <Stack.Screen options={{
        title: "",
        headerRight: () => (
          <View style={{ flexDirection: "row", gap: 18 }}>
            <Pressable accessibilityLabel="Paylaş" onPress={() => Share.share({ message: `${p.name} – ${tl(p.price)}\n${p.url}`, url: p.url })}><Ionicons name="share-outline" size={22} color={colors.ink} /></Pressable>
            <Pressable accessibilityLabel={fav ? "Favorilerden çıkar" : "Favorilere ekle"} onPress={() => { Haptics.selectionAsync().catch(() => {}); toggleFavorite(p.id); }}><Ionicons name={fav ? "heart" : "heart-outline"} size={22} color={fav ? colors.sale : colors.ink} /></Pressable>
          </View>
        ),
      }} />
      <ScrollView>
        <FlatList ref={gallery} data={images} horizontal pagingEnabled showsHorizontalScrollIndicator={false} keyExtractor={(src, i) => `${src}-${i}`}
          onMomentumScrollEnd={(e) => setSlide(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => <Image source={item} style={{ width, height: width * 1.05, backgroundColor: colors.soft }} contentFit="cover" transition={200} accessibilityLabel={p.imageAlt} />} />
        {images.length > 1 && (
          <View style={styles.dots}>{images.map((_, i) => <View key={i} style={[styles.dot, i === slide && styles.dotActive]} />)}</View>
        )}
        <View style={styles.body}>
          <Text style={styles.eyebrow}>{audience(p.cat)} · {p.sub}{p.brand ? ` · ${p.brand}` : ""}</Text>
          <Text style={styles.title}>{p.name}</Text>
          {p.badge && <Text style={styles.badge}>★ {p.badge}</Text>}
          <View style={{ marginTop: 10 }}><Price price={p.price} basePrice={p.basePrice} salePrice={p.salePrice} size="lg" /></View>

          <Text style={styles.label}>Numara seçin</Text>
          <View style={styles.sizes}>
            {allSizes.map((s) => {
              const available = p.sizes.includes(s);
              const active = size === s;
              return (
                <Pressable key={s} disabled={!available} onPress={() => { Haptics.selectionAsync().catch(() => {}); setSize(s); }}
                  accessibilityLabel={`${s} numara${available ? "" : ", stokta yok"}`} accessibilityState={{ selected: active, disabled: !available }}
                  style={[styles.size, active && styles.sizeActive, !available && styles.sizeOff]}>
                  <Text style={[styles.sizeText, active && { color: colors.white }, !available && styles.sizeTextOff]}>{s}</Text>
                </Pressable>
              );
            })}
          </View>

          {!!p.description && <Text style={styles.desc}>{p.description}</Text>}

          <View style={styles.perks}>
            <Perk icon="cube-outline" title="Hızlı kargo" text={catalog ? `${tl(catalog.pricing.freeShippingThreshold)} üzeri ücretsiz` : "Türkiye geneli"} />
            <Perk icon="refresh-outline" title="14 gün iade" text="Ücretsiz ve kolay" />
            <Perk icon="wallet-outline" title="Kapıda ödeme" text="Teslimatta öde" />
            <Perk icon="headset-outline" title="7/24 destek" text={catalog?.support.phone ?? ""} />
          </View>
        </View>
      </ScrollView>
      <View style={styles.bar}>
        <View style={{ flex: 1 }}>
          <Text style={styles.barLabel}>{size ? `${size} numara` : "Numara seçilmedi"}</Text>
          <Text style={styles.barPrice}>{tl(p.price)}</Text>
        </View>
        <Button title={p.sizes.length ? "Sepete ekle" : "Tükendi"} icon="bag-add-outline" onPress={add} disabled={!p.sizes.length} style={{ flex: 1.4 }} />
      </View>
    </SafeAreaView>
  );
}

function Perk({ icon, title, text }: { icon: ComponentProps<typeof Ionicons>["name"]; title: string; text: string }) {
  return (
    <View style={styles.perk}>
      <Ionicons name={icon} size={20} color={colors.ink} />
      <Text style={styles.perkTitle}>{title}</Text>
      <Text style={styles.perkText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, paddingTop: 12 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.line },
  dotActive: { width: 18, backgroundColor: colors.ink },
  body: { padding: 16, paddingBottom: 32 },
  eyebrow: { fontSize: 11, fontWeight: "700", letterSpacing: 1.8, color: colors.muted, textTransform: "uppercase" },
  title: { fontSize: 26, fontWeight: "800", color: colors.ink, marginTop: 6, letterSpacing: -0.5 },
  badge: { marginTop: 8, fontSize: 12, fontWeight: "800", color: colors.sale },
  label: { fontSize: 14, fontWeight: "700", color: colors.ink, marginTop: 24, marginBottom: 10 },
  sizes: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  size: { width: 56, height: 48, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  sizeActive: { backgroundColor: colors.black, borderColor: colors.black },
  sizeOff: { backgroundColor: colors.soft, borderColor: colors.soft },
  sizeText: { fontSize: 15, fontWeight: "700", color: colors.ink },
  sizeTextOff: { color: "#b5b5b5", textDecorationLine: "line-through" },
  desc: { fontSize: 14, lineHeight: 21, color: colors.muted, marginTop: 22 },
  perks: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 24 },
  perk: { width: "48%", borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: 12, gap: 3 },
  perkTitle: { fontSize: 13, fontWeight: "800", color: colors.ink, marginTop: 4 },
  perkText: { fontSize: 11, color: colors.muted },
  bar: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.white },
  barLabel: { fontSize: 11, color: colors.muted },
  barPrice: { fontSize: 18, fontWeight: "900", color: colors.ink },
});

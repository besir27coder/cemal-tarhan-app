import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Link } from "expo-router";
import * as Linking from "expo-linking";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ProductGrid } from "@/components/ProductGrid";
import { Empty, Button } from "@/components/ui";
import { discountPercent, imageFor, tl } from "@/lib/format";
import { useStore } from "@/lib/store";
import { colors, radius } from "@/lib/theme";

type Sort = "onerilen" | "artan" | "azalan" | "indirim";
const SORTS: { id: Sort; label: string }[] = [
  { id: "onerilen", label: "Önerilen" }, { id: "indirim", label: "İndirimli" }, { id: "artan", label: "Fiyat ↑" }, { id: "azalan", label: "Fiyat ↓" },
];

export default function Home() {
  const { catalog, error, refresh } = useStore();
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("onerilen");
  const [brand, setBrand] = useState<string | null>(null);

  const products = catalog?.products ?? [];
  const brands = useMemo(() => [...new Set(products.map((p) => p.brand).filter((b): b is string => !!b))], [products]);
  const featured = useMemo(() => {
    const onSale = products.filter((p) => discountPercent(p.basePrice, p.salePrice) !== null);
    return (onSale.length ? onSale : products.filter((p) => p.isNew)).slice(0, 6);
  }, [products]);
  const list = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    let out = products.filter((p) => (!q || p.name.toLocaleLowerCase("tr-TR").includes(q)) && (!brand || p.brand === brand));
    if (sort === "artan") out = [...out].sort((a, b) => a.price - b.price);
    if (sort === "azalan") out = [...out].sort((a, b) => b.price - a.price);
    if (sort === "indirim") out = out.filter((p) => discountPercent(p.basePrice, p.salePrice) !== null);
    return out;
  }, [products, query, sort, brand]);
  const maxDiscount = Math.max(0, ...products.map((p) => discountPercent(p.basePrice, p.salePrice) ?? 0));

  if (!catalog && error) {
    return <SafeAreaView style={{ flex: 1 }}><Empty icon="cloud-offline-outline" title="Bağlantı kurulamadı" text={error}><Button title="Tekrar dene" onPress={refresh} /></Empty></SafeAreaView>;
  }

  const header = (
    <View>
      <View style={styles.top}>
        <View>
          <Text style={styles.brand}>CEMAL TARHAN</Text>
          <Text style={styles.slogan}>Adımlarınıza değer katar</Text>
        </View>
        <Pressable accessibilityLabel="7/24 müşteri destek hattını ara" onPress={() => catalog && Linking.openURL(catalog.support.href)} style={styles.iconBtn}>
          <Ionicons name="call-outline" size={20} color={colors.ink} />
        </Pressable>
      </View>

      {maxDiscount > 0 && (
        <View style={styles.banner}>
          <Text style={styles.bannerEyebrow}>KAMPANYA</Text>
          <Text style={styles.bannerTitle}>%{maxDiscount}'e varan indirimler</Text>
          <Text style={styles.bannerText}>{catalog ? `${tl(catalog.pricing.cartDiscountThreshold)} üzeri sepette ${tl(catalog.pricing.cartDiscountAmount)} indirim` : ""}</Text>
        </View>
      )}

      {featured.length > 0 && (
        <>
          <Text style={styles.section}>Öne çıkanlar</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 16 }} style={{ marginHorizontal: -16, paddingLeft: 16 }}>
            {featured.map((p) => (
              <Link key={p.id} href={{ pathname: "/urun/[id]", params: { id: p.id } }} asChild>
                <Pressable style={[styles.feature, { width: width * 0.62 }]}>
                  <Image source={imageFor(p, "large")} style={StyleSheet.absoluteFill} contentFit="cover" />
                  <View style={styles.featureShade} />
                  <View style={styles.featureText}>
                    <Text style={styles.featureName} numberOfLines={2}>{p.name}</Text>
                    <Text style={styles.featurePrice}>{tl(p.price)}</Text>
                  </View>
                </Pressable>
              </Link>
            ))}
          </ScrollView>
        </>
      )}

      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Model veya marka ara" placeholderTextColor={colors.muted} style={styles.searchInput} returnKeyType="search" clearButtonMode="while-editing" />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {SORTS.map((s) => <Chip key={s.id} label={s.label} active={sort === s.id} onPress={() => setSort(s.id)} />)}
        <View style={styles.divider} />
        {brands.map((b) => <Chip key={b} label={b} active={brand === b} onPress={() => setBrand(brand === b ? null : b)} />)}
      </ScrollView>
      <Text style={styles.count}>{list.length} ürün</Text>
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.white }}>
      <ProductGrid products={list} header={header} empty={<Empty icon="search-outline" title="Ürün bulunamadı" text="Aramanızı ya da filtreleri değiştirmeyi deneyin." />} />
    </SafeAreaView>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]} accessibilityState={{ selected: active }}>
      <Text style={[styles.chipText, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 8, paddingBottom: 16 },
  brand: { fontSize: 22, fontWeight: "900", letterSpacing: 2, color: colors.ink },
  slogan: { fontSize: 12, color: colors.muted, marginTop: 2 },
  iconBtn: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  banner: { backgroundColor: colors.black, borderRadius: radius.lg, padding: 20, marginBottom: 22 },
  bannerEyebrow: { color: "rgba(255,255,255,0.6)", fontSize: 11, fontWeight: "800", letterSpacing: 2.4 },
  bannerTitle: { color: colors.white, fontSize: 24, fontWeight: "800", marginTop: 6, letterSpacing: -0.4 },
  bannerText: { color: "rgba(255,255,255,0.75)", fontSize: 13, marginTop: 6 },
  section: { fontSize: 18, fontWeight: "800", color: colors.ink, marginBottom: 12 },
  feature: { height: 260, borderRadius: radius.lg, overflow: "hidden", backgroundColor: colors.soft },
  featureShade: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.18)" },
  featureText: { position: "absolute", left: 14, right: 14, bottom: 14 },
  featureName: { color: colors.white, fontSize: 16, fontWeight: "800" },
  featurePrice: { color: colors.white, fontSize: 14, marginTop: 4, fontWeight: "600" },
  search: { flexDirection: "row", alignItems: "center", gap: 8, height: 46, borderRadius: radius.pill, backgroundColor: colors.soft, paddingHorizontal: 16, marginTop: 24 },
  searchInput: { flex: 1, fontSize: 15, color: colors.ink },
  chips: { gap: 8, paddingVertical: 14, alignItems: "center" },
  chip: { paddingHorizontal: 14, height: 34, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, justifyContent: "center" },
  chipActive: { backgroundColor: colors.black, borderColor: colors.black },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.ink },
  divider: { width: 1, height: 20, backgroundColor: colors.line, marginHorizontal: 4 },
  count: { fontSize: 12, color: colors.muted, marginBottom: 12 },
});

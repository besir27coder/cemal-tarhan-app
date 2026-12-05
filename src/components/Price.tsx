import { StyleSheet, Text, View } from "react-native";
import { discountPercent, tl } from "@/lib/format";
import { colors } from "@/lib/theme";

export function Price({ price, basePrice, salePrice, size = "sm" }: { price: number; basePrice: number; salePrice: number | null; size?: "sm" | "lg" }) {
  const pct = discountPercent(basePrice, salePrice);
  const big = size === "lg";
  return (
    <View style={styles.wrap}>
      {pct !== null && <Text style={[styles.old, big && { fontSize: 15 }]}>{tl(basePrice)}</Text>}
      <Text style={[styles.now, big && { fontSize: 24 }, pct !== null && { color: colors.sale }]}>{tl(price)}</Text>
      {pct !== null && <Text style={styles.pct}>%{pct}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", alignItems: "baseline", gap: 6, flexWrap: "wrap" },
  old: { fontSize: 12, color: colors.muted, textDecorationLine: "line-through" },
  now: { fontSize: 15, fontWeight: "800", color: colors.ink },
  pct: { fontSize: 11, fontWeight: "800", color: colors.white, backgroundColor: colors.sale, paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4, overflow: "hidden" },
});

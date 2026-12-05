import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/ui";
import { tl } from "@/lib/format";
import { useStore } from "@/lib/store";
import { colors } from "@/lib/theme";

export default function OrderDone() {
  const { no, total } = useLocalSearchParams<{ no: string; total: string }>();
  const { catalog } = useStore();
  return (
    <View style={styles.wrap}>
      <View style={styles.icon}><Ionicons name="checkmark" size={40} color={colors.white} /></View>
      <Text style={styles.title}>Siparişiniz alındı</Text>
      <Text style={styles.no}>Sipariş no: {no}</Text>
      {!!total && <Text style={styles.text}>Kapıda ödenecek tutar: {tl(Number(total))}</Text>}
      <Text style={styles.text}>Siparişiniz hazırlanıp 1–3 iş günü içinde kargoya verilecek. Sorularınız için 7/24 bize ulaşabilirsiniz.</Text>
      <Button title="Alışverişe devam" onPress={() => router.replace("/")} style={{ alignSelf: "stretch", marginTop: 20 }} />
      <Button title="WhatsApp'tan sipariş takibi" variant="outline" icon="logo-whatsapp" onPress={() => Linking.openURL(catalog?.support.whatsapp ?? "https://wa.me/905436976140")} style={{ alignSelf: "stretch", marginTop: 10 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.white },
  icon: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.black, alignItems: "center", justifyContent: "center", marginBottom: 20 },
  title: { fontSize: 26, fontWeight: "900", color: colors.ink },
  no: { fontSize: 15, fontWeight: "700", color: colors.ink, marginTop: 8 },
  text: { fontSize: 14, color: colors.muted, textAlign: "center", marginTop: 10, lineHeight: 21 },
});

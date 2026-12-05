import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import Constants from "expo-constants";
import type { ComponentProps } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { API_BASE } from "@/lib/api";
import { useStore } from "@/lib/store";
import { colors, radius } from "@/lib/theme";

type Item = { icon: ComponentProps<typeof Ionicons>["name"]; title: string; text?: string; onPress: () => void };

export default function Account() {
  const { catalog } = useStore();
  const support = catalog?.support;
  const groups: { title: string; items: Item[] }[] = [
    { title: "Yardım", items: [
      { icon: "call-outline", title: "7/24 destek hattı", text: support?.phone ?? "0555 491 15 45", onPress: () => Linking.openURL(support?.href ?? "tel:+905554911545") },
      { icon: "logo-whatsapp", title: "WhatsApp ile yaz", text: "Sipariş takibi ve sorular", onPress: () => Linking.openURL(support?.whatsapp ?? "https://wa.me/905436976140") },
      { icon: "mail-outline", title: "E-posta", text: support?.email ?? "cemaltarhan@cemaltarhan.com", onPress: () => Linking.openURL(`mailto:${support?.email ?? "cemaltarhan@cemaltarhan.com"}`) },
    ] },
    { title: "Mağaza", items: [
      { icon: "location-outline", title: "Fatsa mağazası", text: "Mustafakemalpaşa Mah., Sakarya Cd., Fatsa/Ordu", onPress: () => Linking.openURL("https://www.google.com/maps/dir/?api=1&destination=Mustafakemalpa%C5%9Fa%20Mah.%2C%20Sakarya%20Cd.%2C%2052400%20Fatsa%2FOrdu") },
      { icon: "refresh-circle-outline", title: "İade politikası", text: "14 gün ücretsiz iade", onPress: () => Linking.openURL(`${API_BASE}/iade-politikasi`) },
      { icon: "globe-outline", title: "Web sitesi", text: "cemaltarhan.com", onPress: () => Linking.openURL(API_BASE) },
    ] },
  ];
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Hoş geldiniz</Text>
        <Text style={styles.heroText}>Üyelik, sipariş geçmişi ve stok alarmları çok yakında burada.</Text>
      </View>
      {groups.map((group) => (
        <View key={group.title} style={{ gap: 8 }}>
          <Text style={styles.groupTitle}>{group.title}</Text>
          <View style={styles.card}>
            {group.items.map((item, i) => (
              <Pressable key={item.title} onPress={item.onPress} style={[styles.item, i > 0 && styles.itemBorder]}>
                <Ionicons name={item.icon} size={22} color={colors.ink} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  {item.text && <Text style={styles.itemText}>{item.text}</Text>}
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>
            ))}
          </View>
        </View>
      ))}
      <Text style={styles.version}>Cemal Tarhan · Sürüm {Constants.expoConfig?.version ?? "1.0.0"}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 22, paddingBottom: 40 },
  hero: { backgroundColor: colors.black, borderRadius: radius.lg, padding: 22 },
  heroTitle: { color: colors.white, fontSize: 24, fontWeight: "900" },
  heroText: { color: "rgba(255,255,255,0.7)", fontSize: 14, marginTop: 6, lineHeight: 20 },
  groupTitle: { fontSize: 12, fontWeight: "800", letterSpacing: 2, color: colors.muted, textTransform: "uppercase" },
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, overflow: "hidden" },
  item: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16 },
  itemBorder: { borderTopWidth: 1, borderTopColor: colors.line },
  itemTitle: { fontSize: 15, fontWeight: "700", color: colors.ink },
  itemText: { fontSize: 12, color: colors.muted, marginTop: 2 },
  version: { textAlign: "center", fontSize: 11, color: colors.muted },
});

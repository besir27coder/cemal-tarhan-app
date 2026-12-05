import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import type { ComponentProps, ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { colors, radius } from "@/lib/theme";

export function Button({ title, onPress, variant = "solid", icon, disabled, loading, style }: {
  title: string; onPress: () => void; variant?: "solid" | "outline"; icon?: ComponentProps<typeof Ionicons>["name"];
  disabled?: boolean; loading?: boolean; style?: ViewStyle;
}) {
  const solid = variant === "solid";
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled || loading}
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); onPress(); }}
      style={({ pressed }) => [styles.button, solid ? styles.solid : styles.outline, (disabled || pressed) && { opacity: disabled ? 0.4 : 0.85 }, style]}>
      {loading ? <ActivityIndicator color={solid ? colors.white : colors.ink} /> : (
        <>
          {icon && <Ionicons name={icon} size={18} color={solid ? colors.white : colors.ink} />}
          <Text style={[styles.buttonText, { color: solid ? colors.white : colors.ink }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Row({ label, value, strong, tone }: { label: string; value: string; strong?: boolean; tone?: "sale" }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowText, strong && styles.strong]}>{label}</Text>
      <Text style={[styles.rowText, strong && styles.strong, tone === "sale" && { color: colors.sale }]}>{value}</Text>
    </View>
  );
}

export function Empty({ icon, title, text, children }: { icon: ComponentProps<typeof Ionicons>["name"]; title: string; text?: string; children?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={44} color={colors.ink} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {text && <Text style={styles.emptyText}>{text}</Text>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { height: 52, borderRadius: radius.pill, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 20 },
  solid: { backgroundColor: colors.black },
  outline: { borderWidth: 1, borderColor: colors.ink, backgroundColor: colors.white },
  buttonText: { fontSize: 15, fontWeight: "700" },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  rowText: { fontSize: 14, color: colors.muted },
  strong: { fontSize: 17, fontWeight: "800", color: colors.ink },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 },
  emptyTitle: { fontSize: 20, fontWeight: "800", color: colors.ink, textAlign: "center" },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: "center", lineHeight: 20, marginBottom: 12 },
});

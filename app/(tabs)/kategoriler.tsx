import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { CATEGORY_TREE, slugify } from "@/lib/format";
import { useStore } from "@/lib/store";
import { colors, radius } from "@/lib/theme";

export default function Categories() {
  const { catalog } = useStore();
  const filled = new Set(catalog?.categoryPaths ?? []);
  const count = (path: string) => catalog?.products.filter((p) => {
    const [cat, sub] = path.split("/");
    return p.cat === cat && (!sub || slugify(p.sub) === sub);
  }).length ?? 0;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {CATEGORY_TREE.filter((c) => filled.has(c.id)).map((category) => (
        <View key={category.id} style={styles.block}>
          <Link href={{ pathname: "/kategori/[...path]", params: { path: [category.id] } }} asChild>
            <Pressable style={styles.main}>
              <View>
                <Text style={styles.mainTitle}>{category.name}</Text>
                <Text style={styles.mainCount}>{count(category.id)} model</Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color={colors.white} />
            </Pressable>
          </Link>
          {category.subs.map((sub) => `${category.id}/${slugify(sub)}`).filter((path) => filled.has(path)).map((path) => {
            const sub = category.subs.find((s) => `${category.id}/${slugify(s)}` === path)!;
            return (
              <Link key={path} href={{ pathname: "/kategori/[...path]", params: { path: path.split("/") } }} asChild>
                <Pressable style={styles.sub}>
                  <Text style={styles.subTitle}>{sub}</Text>
                  <Text style={styles.subCount}>{count(path)}</Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                </Pressable>
              </Link>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 20 },
  block: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, overflow: "hidden" },
  main: { backgroundColor: colors.black, padding: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  mainTitle: { color: colors.white, fontSize: 24, fontWeight: "900", letterSpacing: -0.4 },
  mainCount: { color: "rgba(255,255,255,0.65)", fontSize: 13, marginTop: 2 },
  sub: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1, borderTopColor: colors.line },
  subTitle: { flex: 1, fontSize: 16, fontWeight: "600", color: colors.ink },
  subCount: { fontSize: 13, color: colors.muted, marginRight: 8 },
});

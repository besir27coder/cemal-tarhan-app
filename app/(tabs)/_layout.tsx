import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useStore } from "@/lib/store";
import { colors } from "@/lib/theme";

export default function TabsLayout() {
  const { cart, favorites } = useStore();
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.black, tabBarInactiveTintColor: "#9a9a9a", headerShadowVisible: false, headerTitleStyle: { fontWeight: "800" }, tabBarLabelStyle: { fontSize: 11, fontWeight: "600" } }}>
      <Tabs.Screen name="index" options={{ title: "Keşfet", headerShown: false, tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "home" : "home-outline"} size={22} color={color} /> }} />
      <Tabs.Screen name="kategoriler" options={{ title: "Kategoriler", tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "grid" : "grid-outline"} size={22} color={color} /> }} />
      <Tabs.Screen name="favoriler" options={{ title: "Favoriler", tabBarBadge: favorites.length || undefined, tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "heart" : "heart-outline"} size={22} color={color} /> }} />
      <Tabs.Screen name="sepet" options={{ title: "Sepet", tabBarBadge: cart.length || undefined, tabBarBadgeStyle: { backgroundColor: colors.black }, tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "bag" : "bag-outline"} size={22} color={color} /> }} />
      <Tabs.Screen name="hesap" options={{ title: "Hesabım", tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "person" : "person-outline"} size={22} color={color} /> }} />
    </Tabs>
  );
}

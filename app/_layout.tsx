import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StoreProvider } from "@/lib/store";
import { colors } from "@/lib/theme";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  useEffect(() => { const t = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 400); return () => clearTimeout(t); }, []);
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerTintColor: colors.ink, headerShadowVisible: false, headerBackTitle: "Geri", contentStyle: { backgroundColor: colors.white }, headerTitleStyle: { fontWeight: "700" } }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="urun/[id]" options={{ title: "" }} />
          <Stack.Screen name="kategori/[...path]" options={{ title: "Kategori" }} />
          <Stack.Screen name="odeme" options={{ title: "Ödeme" }} />
          <Stack.Screen name="siparis-tamam" options={{ title: "Sipariş alındı", headerBackVisible: false, gestureEnabled: false }} />
        </Stack>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

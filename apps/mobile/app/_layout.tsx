import { Stack } from "expo-router";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  useEffect(() => {
    // Status bar discreta (notificacoes discretas)
  }, []);
  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="#0b0b10" />
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="oraculo-diario" options={{ title: "Oraculo Diario" }} />
        <Stack.Screen name="feed" options={{ title: "Feed Social" }} />
        <Stack.Screen name="grimorio" options={{ title: "Grimorio" }} />
        <Stack.Screen name="sinastria" options={{ title: "Sinastria" }} />
      </Stack>
    </SafeAreaProvider>
  );
}

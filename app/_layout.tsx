import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@/ThemeContext";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="scan-result" options={{ presentation: "modal" }} />
          <Stack.Screen name="receipt/[id]" />
          <Stack.Screen name="profile" />
        </Stack>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}

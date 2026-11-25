import "@/global.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";

import { AddTransactionModal } from "@/components/finance/AddTransactionModal";
import { useColors } from "@/hooks/use-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { FinanceProvider, useFinance } from "@/lib/finance/store";
import { SessionProvider, useSession } from "@/lib/session-store";
import { ThemeProvider } from "@/lib/theme-provider";
import { createTRPCClient, trpc } from "@/lib/trpc";

export const unstable_settings = { anchor: "(tabs)" };

// Racine : providers + garde de session (welcome/login tant qu'aucune session locale).
export default function RootLayout() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } } }),
  );
  const [trpcClient] = useState(() => createTRPCClient());

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <SafeAreaProvider initialMetrics={initialWindowMetrics ?? undefined}>
          <SessionProvider>
            <FinanceProvider>
              <trpc.Provider client={trpcClient} queryClient={queryClient}>
                <QueryClientProvider client={queryClient}>
                  <RootNavigator />
                  <AddTransactionModal />
                </QueryClientProvider>
              </trpc.Provider>
            </FinanceProvider>
          </SessionProvider>
        </SafeAreaProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const colors = useColors();
  const scheme = useColorScheme();
  const { session, hydrated } = useSession();
  const { ready, needsSetup } = useFinance();
  const segments = useSegments();
  const router = useRouter();

  const inAuthRoute = segments[0] === "welcome" || segments[0] === "login" || segments[0] === "setup";
  useEffect(() => {
    if (!hydrated || !ready) return;
    if (!session && !inAuthRoute) router.replace("/welcome");
    else if (session && needsSetup && segments[0] !== "setup") router.replace("/setup");
    else if (session && !needsSetup && inAuthRoute) router.replace("/");
  }, [hydrated, ready, session, needsSetup, inAuthRoute, segments, router]);

  if (!hydrated || !ready) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="login" />
        <Stack.Screen name="setup" />
        <Stack.Screen name="oauth/callback" />
      </Stack>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
    </>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: "center", justifyContent: "center" },
});

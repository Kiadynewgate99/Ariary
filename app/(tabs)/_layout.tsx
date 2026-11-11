import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";
import { Tabs } from "expo-router";

// Forme minimale de la barre d'onglets Expo Router (évite un import interne fragile).
type AppTabBarProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  navigateToTab: (routeKey: string) => void;
};
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/use-colors";
import { useFinance } from "@/lib/finance/store";

// Onglets visibles ; comptes et budgets restent des écrans du groupe mais hors barre
// (href: null casserait leurs routes, d'où une barre personnalisée).
const visibleTabs = [
  { name: "index", label: "Accueil", icon: "home" },
  { name: "transactions", label: "Transactions", icon: "receipt-long" },
  { name: "add", label: "Ajouter", icon: "add" },
  { name: "analytics", label: "Analyse", icon: "insights" },
  { name: "profile", label: "Profil", icon: "person-outline" },
] as const;

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="transactions" />
      <Tabs.Screen name="add" />
      <Tabs.Screen name="analytics" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="accounts" />
      <Tabs.Screen name="budgets" />
    </Tabs>
  );
}

function AppTabBar({ state, navigateToTab }: AppTabBarProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 9);

  const onTabPress = (routeKey: string) => {
    Haptics.selectionAsync().catch(() => undefined);
    navigateToTab(routeKey);
  };

  return (
    <View
      style={[
        styles.bar,
        {
          height: 62 + bottomPadding,
          paddingBottom: bottomPadding,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      ]}
    >
      {visibleTabs.map((tab) => {
        if (tab.name === "add") return <QuickAddButton key={tab.name} />;
        const route = state.routes.find((r) => r.name === tab.name);
        if (!route) return null;
        const focused = state.routes[state.index]?.key === route.key;
        const color = focused ? colors.primary : colors.muted;
        return (
          <Pressable
            key={tab.name}
            onPress={() => onTabPress(route.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            style={styles.tab}
          >
            <MaterialIcons name={tab.icon as never} size={23} color={color} />
            <Text style={[styles.tabLabel, { color }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function QuickAddButton() {
  const colors = useColors();
  const { openAdd } = useFinance();
  return (
    <Pressable onPress={openAdd} accessibilityRole="button" accessibilityLabel="Ajouter une transaction" style={styles.quickAdd}>
      <View style={[styles.quickAddCircle, { backgroundColor: colors.primary, borderColor: colors.background }]}>
        <MaterialIcons name="add" size={27} color="#FFFFFF" />
      </View>
      <Text style={[styles.quickAddLabel, { color: colors.primary }]}>Ajouter</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", borderTopWidth: 1, paddingTop: 7 },
  tab: { flex: 1, alignItems: "center", justifyContent: "flex-start", minHeight: 44 },
  tabLabel: { fontSize: 10, fontWeight: "700", marginTop: 2 },
  quickAdd: { width: 82, alignItems: "center", justifyContent: "flex-start", marginTop: -18 },
  quickAddCircle: { width: 54, height: 54, borderRadius: 27, alignItems: "center", justifyContent: "center", borderWidth: 5 },
  quickAddLabel: { fontSize: 10, fontWeight: "800", marginTop: 2 },
});

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: "#0F5B43", tabBarInactiveTintColor: "#75817A" }}>
      <Tabs.Screen name="index" options={{ title: "Accueil", tabBarIcon: ({ color }) => <MaterialIcons name="home" size={23} color={color as string} /> }} />
      <Tabs.Screen name="transactions" options={{ title: "Transactions", tabBarIcon: ({ color }) => <MaterialIcons name="receipt-long" size={22} color={color as string} /> }} />
      <Tabs.Screen name="add" options={{ title: "Ajouter", tabBarIcon: ({ color }) => <MaterialIcons name="add-circle" size={24} color={color as string} /> }} />
      <Tabs.Screen name="analytics" options={{ title: "Analyse", tabBarIcon: ({ color }) => <MaterialIcons name="insights" size={23} color={color as string} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profil", tabBarIcon: ({ color }) => <MaterialIcons name="person-outline" size={23} color={color as string} /> }} />
    </Tabs>
  );
}

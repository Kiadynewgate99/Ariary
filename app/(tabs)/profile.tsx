import AsyncStorage from "@react-native-async-storage/async-storage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { ScreenHeader, IconHeaderButton } from "@/components/finance/ScreenHeader";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { useColors } from "@/hooks/use-colors";
import { useThemeContext, type ThemePreference } from "@/lib/theme-provider";
import { formatCurrency, getInitials } from "@/lib/finance/format";
import { useFinance } from "@/lib/finance/store";
import { useSession } from "@/lib/session-store";

const NOTIFICATIONS_KEY = "ariary-notifications-enabled";
const preferenceLabels: Record<ThemePreference, string> = { system: "Système", light: "Clair", dark: "Sombre" };
const preferenceCycle: ThemePreference[] = ["system", "light", "dark"];

// Profil : identité réelle de la session, préférences appliquées, actions destructives confirmées.
export default function ProfileScreen() {
  const colors = useColors();
  const router = useRouter();
  const { session, signOut, updateDisplayName } = useSession();
  const { accounts, totalBalance, resetData } = useFinance();
  const { preference, setPreference } = useThemeContext();

  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(session?.displayName ?? "");
  const [notifications, setNotifications] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(NOTIFICATIONS_KEY)
      .then((saved) => setNotifications(saved === "true"))
      .catch(() => undefined);
  }, []);

  const toggleNotifications = (value: boolean) => {
    setNotifications(value);
    AsyncStorage.setItem(NOTIFICATIONS_KEY, String(value)).catch(() => undefined);
  };

  const cyclePreference = () => {
    const next = preferenceCycle[(preferenceCycle.indexOf(preference) + 1) % preferenceCycle.length];
    setPreference(next);
  };

  const saveName = () => {
    if (draftName.trim()) updateDisplayName(draftName.trim());
    setIsEditing(false);
  };

  const version = Constants.expoConfig?.version ?? "1.0.0";

  return (
    <ScreenContainer safeAreaClassName="bg-background">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Profil"
          action={
            <IconHeaderButton accessibilityLabel={isEditing ? "Enregistrer le nom" : "Modifier le profil"} onPress={isEditing ? saveName : () => setIsEditing(true)}>
              <MaterialIcons name={isEditing ? "check" : "edit"} size={20} color={colors.text} />
            </IconHeaderButton>
          }
        />

        <Card style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{getInitials(session?.displayName ?? "Utilisateur")}</Text>
          </View>
          <View style={styles.profileCopy}>
            {isEditing ? (
              <TextInput
                value={draftName}
                onChangeText={setDraftName}
                accessibilityLabel="Nom affiché"
                placeholder="Votre nom"
                placeholderTextColor={colors.muted}
                style={[styles.nameInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }]}
                autoFocus
              />
            ) : (
              <Text style={[styles.profileName, { color: colors.text }]}>{session?.displayName ?? "Utilisateur Ariary"}</Text>
            )}
            <Text style={[styles.profileMeta, { color: colors.muted }]}>{session?.identifier ?? "Session locale"}</Text>
            <Text style={[styles.profileBalance, { color: colors.primary }]}>{formatCurrency(totalBalance)} disponibles</Text>
          </View>
        </Card>

        <View>
          <SectionTitle title="Organisation" />
          <Card style={styles.listCard}>
            <NavRow icon="account-balance-wallet" title="Mes comptes" value={`${accounts.length} comptes`} onPress={() => router.push("/accounts")} />
            <NavRow icon="donut-large" title="Budgets" value="Limites du mois" onPress={() => router.push("/budgets")} />
            <NavRow icon="insights" title="Analyses" value="Tendances et répartition" onPress={() => router.push("/analytics")} />
          </Card>
        </View>

        <View>
          <SectionTitle title="Préférences" />
          <Card style={styles.listCard}>
            <Pressable onPress={cyclePreference} accessibilityRole="button" accessibilityLabel={`Apparence, ${preferenceLabels[preference]}`} style={styles.row}>
              <RowIcon icon="dark-mode" />
              <View style={styles.rowCopy}>
                <Text style={[styles.rowTitle, { color: colors.text }]}>Apparence</Text>
                <Text style={[styles.rowValue, { color: colors.muted }]}>{preferenceLabels[preference]} — touchez pour changer</Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color={colors.muted} />
            </Pressable>
            <View style={[styles.row, { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <RowIcon icon="notifications-none" />
              <View style={styles.rowCopy}>
                <Text style={[styles.rowTitle, { color: colors.text }]}>Notifications</Text>
                <Text style={[styles.rowValue, { color: colors.muted }]}>
                  {notifications ? "Rappels activés" : "Aucun rappel"}
                </Text>
              </View>
              <Switch
                value={notifications}
                onValueChange={toggleNotifications}
                accessibilityLabel="Activer les notifications"
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>
          </Card>
        </View>

        <View>
          <SectionTitle title="Données locales" />
          <Card style={styles.listCard}>
            <Text style={[styles.infoText, { color: colors.muted }]}>
              Vos transactions sont conservées sur cet appareil. Aucune synchronisation serveur n'est active dans cette version.
            </Text>
            <Pressable
              onPress={() => (confirmReset ? (resetData(), setConfirmReset(false)) : setConfirmReset(true))}
              accessibilityRole="button"
              accessibilityLabel="Réinitialiser les données de démonstration"
              style={[styles.row, { borderTopWidth: 1, borderTopColor: colors.border }]}
            >
              <View style={[styles.rowIcon, { backgroundColor: `${colors.error}1A` }]}>
                <MaterialIcons name="restart-alt" size={20} color={colors.error} />
              </View>
              <View style={styles.rowCopy}>
                <Text style={[styles.rowTitle, { color: colors.error }]}>
                  {confirmReset ? "Confirmer la remise à zéro ?" : "Tout recommencer à zéro"}
                </Text>
                <Text style={[styles.rowValue, { color: colors.muted }]}>
                  {confirmReset ? "Transactions et objectif effacés, comptes à zéro. Irréversible." : "Efface les données de ce compte uniquement."}
                </Text>
              </View>
            </Pressable>
            <Pressable
              onPress={signOut}
              accessibilityRole="button"
              accessibilityLabel="Se déconnecter"
              style={[styles.row, { borderTopWidth: 1, borderTopColor: colors.border }]}
            >
              <View style={[styles.rowIcon, { backgroundColor: `${colors.error}1A` }]}>
                <MaterialIcons name="logout" size={20} color={colors.error} />
              </View>
              <Text style={[styles.rowTitle, { color: colors.error }]}>Se déconnecter</Text>
            </Pressable>
          </Card>
        </View>

        <Text style={[styles.version, { color: colors.muted }]}>Ariary · version {version}</Text>
      </ScrollView>
    </ScreenContainer>
  );
}

function RowIcon({ icon }: { icon: string }) {
  const colors = useColors();
  return (
    <View style={[styles.rowIcon, { backgroundColor: colors.primarySoft }]}>
      <MaterialIcons name={icon as never} size={20} color={colors.primary} />
    </View>
  );
}

function NavRow({ icon, title, value, onPress }: { icon: string; title: string; value: string; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}, ${value}`} style={styles.row}>
      <RowIcon icon={icon} />
      <View style={styles.rowCopy}>
        <Text style={[styles.rowTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.rowValue, { color: colors.muted }]}>{value}</Text>
      </View>
      <MaterialIcons name="chevron-right" size={20} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 18 },
  profileCard: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 58, height: 58, borderRadius: 29, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#FFFFFF", fontSize: 17, fontWeight: "900" },
  profileCopy: { flex: 1, marginLeft: 13 },
  profileName: { fontSize: 16, fontWeight: "900" },
  nameInput: { height: 40, borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, fontSize: 15, fontWeight: "700" },
  profileMeta: { fontSize: 11, marginTop: 4 },
  profileBalance: { fontSize: 11, fontWeight: "800", marginTop: 7 },
  listCard: { paddingVertical: 4 },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 13, minHeight: 48 },
  rowIcon: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  rowCopy: { flex: 1, marginLeft: 11 },
  rowTitle: { fontSize: 13, fontWeight: "800" },
  rowValue: { fontSize: 11, marginTop: 3 },
  infoText: { fontSize: 12, lineHeight: 17, paddingVertical: 10 },
  version: { fontSize: 11, textAlign: "center", marginTop: 4 },
});

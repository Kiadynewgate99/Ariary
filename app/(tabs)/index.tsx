import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { CategoryBreakdown, TransactionRow } from "@/components/finance/TransactionRow";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Sparkline } from "@/components/ui/charts";
import { useColors } from "@/hooks/use-colors";
import { monthKey, savingsProgress } from "@/lib/finance/calculations";
import { formatCurrency, formatPercent, formatVariation, getInitials, toIsoDate } from "@/lib/finance/format";
import { useFinance } from "@/lib/finance/store";
import { useSession } from "@/lib/session-store";

// Accueil : solde, flux du mois, répartition, objectif, mouvements récents.
export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const { session } = useSession();
  const { transactions, accounts, totals, categorySpending, savingsGoal, totalBalance, accountName } = useFinance();

  const displayName = session?.displayName ?? "Utilisateur Ariary";
  const firstName = displayName.trim().split(/\s+/)[0];
  const hour = new Date().getHours();
  const greeting = hour >= 18 || hour < 5 ? "Bonsoir" : "Bonjour";

  const { variation, sparkValues } = useMemo(() => {
    const now = new Date();
    const monthNet = (offset: number) => {
      const ref = new Date(now.getFullYear(), now.getMonth() - offset, 15);
      const key = monthKey(toIsoDate(ref));
      const net = transactions
        .filter((t) => monthKey(t.date) === key)
        .reduce((sum, t) => sum + (t.type === "income" ? t.amount : -t.amount), 0);
      return net;
    };
    const nets = [5, 4, 3, 2, 1, 0].map(monthNet);
    const cumulative: number[] = [];
    nets.reduce((acc, net) => { const next = acc + net; cumulative.push(next); return next; }, 0);
    return {
      variation: formatVariation(nets[5], nets[4]),
      sparkValues: cumulative,
    };
  }, [transactions]);

  const progress = savingsGoal ? savingsProgress(savingsGoal.saved, savingsGoal.target) : 0;
  const recent = transactions.slice(0, 3);

  return (
    <ScreenContainer safeAreaClassName="bg-background">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>{getInitials(displayName)}</Text>
          </View>
          <View>
            <Text style={[styles.greeting, { color: colors.text }]}>{greeting}, {firstName}</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>Voici votre vue financière</Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push("/accounts")}
          accessibilityRole="button"
          accessibilityLabel="Voir mes comptes"
          style={[styles.balanceCard, { backgroundColor: colors.primary }]}
        >
          <View style={styles.balanceTop}>
            <View>
              <Text style={[styles.balanceLabel, { color: colors.primarySoft }]}>Solde total</Text>
              <Text style={styles.balanceAmount}>{formatCurrency(totalBalance)}</Text>
              {variation ? (
                <Text style={[styles.balanceChange, { color: colors.primarySoft }]}>{variation} vs mois dernier</Text>
              ) : (
                <Text style={[styles.balanceChange, { color: colors.primarySoft }]}>Ce mois-ci</Text>
              )}
            </View>
            <Sparkline values={sparkValues} />
          </View>
          <View style={[styles.balanceFooter, { borderTopColor: colors.primarySoft }]}>
            <Text style={[styles.balanceFooterText, { color: colors.primarySoft }]}>{accounts.length} comptes</Text>
            <MaterialIcons name="arrow-forward" size={18} color={colors.primarySoft} />
          </View>
        </Pressable>

        <View style={styles.metricsRow}>
          <Card style={styles.metricCard}>
            <View style={styles.metricHeading}>
              <View style={[styles.dot, { backgroundColor: colors.success }]} />
              <Text style={[styles.metricLabel, { color: colors.muted }]}>Revenus</Text>
            </View>
            <Text style={[styles.metricAmount, { color: colors.text }]}>{formatCurrency(totals.income)}</Text>
            <Text style={[styles.metricHint, { color: colors.muted }]}>Ce mois-ci</Text>
          </Card>
          <Card style={styles.metricCard}>
            <View style={styles.metricHeading}>
              <View style={[styles.dot, { backgroundColor: colors.error }]} />
              <Text style={[styles.metricLabel, { color: colors.muted }]}>Dépenses</Text>
            </View>
            <Text style={[styles.metricAmount, { color: colors.text }]}>{formatCurrency(totals.expenses)}</Text>
            <Text style={[styles.metricHint, { color: colors.muted }]}>Ce mois-ci</Text>
          </Card>
        </View>

        <View>
          <SectionTitle title="Dépenses par catégorie" action="Analyse" onAction={() => router.push("/analytics")} />
          <Card>
            <CategoryBreakdown data={categorySpending} centerLabel="Ce mois" />
          </Card>
        </View>

        {savingsGoal ? (
        <View>
          <SectionTitle title="Objectif d'épargne" />
          <Card>
            <View style={styles.goalHeader}>
              <View style={[styles.goalIcon, { backgroundColor: `${colors.warning}26` }]}>
                <MaterialIcons name="emoji-events" size={24} color={colors.warning} />
              </View>
              <View style={styles.goalText}>
                <Text style={[styles.goalTitle, { color: colors.text }]}>{savingsGoal.title}</Text>
                <Text style={[styles.goalDeadline, { color: colors.muted }]}>Objectif pour {savingsGoal.deadline}</Text>
              </View>
              <Text style={[styles.goalPercent, { color: colors.text }]}>{formatPercent(progress)}</Text>
            </View>
            <ProgressBar progress={progress} color={colors.warning} height={8} label={`Épargne ${formatPercent(progress)}`} />
            <View style={styles.goalFooter}>
              <Text style={[styles.goalSaved, { color: colors.text }]}>{formatCurrency(savingsGoal.saved)}</Text>
              <Text style={[styles.goalTarget, { color: colors.muted }]}>sur {formatCurrency(savingsGoal.target)}</Text>
            </View>
          </Card>
        </View>
        ) : null}

        <View>
          <SectionTitle title="Transactions récentes" action="Tout voir" onAction={() => router.push("/transactions")} />
          {recent.length === 0 ? (
            <EmptyState title="Aucune transaction" detail="Ajoutez votre premier mouvement avec le bouton +." />
          ) : (
            <Card style={styles.listCard}>
              {recent.map((transaction) => (
                <TransactionRow key={transaction.id} transaction={transaction} accountName={accountName(transaction.accountId)} />
              ))}
            </Card>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 20 },
  header: { flexDirection: "row", alignItems: "center", gap: 11 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  avatarText: { fontWeight: "800", fontSize: 13 },
  greeting: { fontSize: 19, fontWeight: "800" },
  subtitle: { fontSize: 12, marginTop: 3 },
  balanceCard: { borderRadius: 22, padding: 20 },
  balanceTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  balanceLabel: { fontSize: 13, fontWeight: "700" },
  balanceAmount: { color: "#FFFFFF", fontSize: 30, fontWeight: "900", marginTop: 7, letterSpacing: -0.5 },
  balanceChange: { fontSize: 12, fontWeight: "700", marginTop: 6 },
  balanceFooter: { borderTopWidth: 1, marginTop: 18, paddingTop: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  balanceFooterText: { fontSize: 11 },
  metricsRow: { flexDirection: "row", gap: 12 },
  metricCard: { flex: 1 },
  metricHeading: { flexDirection: "row", alignItems: "center", gap: 7 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  metricLabel: { fontSize: 12, fontWeight: "700" },
  metricAmount: { fontSize: 17, fontWeight: "900", marginTop: 11 },
  metricHint: { fontSize: 11, marginTop: 4 },
  goalHeader: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  goalIcon: { width: 43, height: 43, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  goalText: { flex: 1, marginLeft: 11 },
  goalTitle: { fontSize: 14, fontWeight: "800" },
  goalDeadline: { fontSize: 11, marginTop: 4 },
  goalPercent: { fontSize: 15, fontWeight: "900" },
  goalFooter: { flexDirection: "row", justifyContent: "space-between", marginTop: 9 },
  goalSaved: { fontSize: 12, fontWeight: "800" },
  goalTarget: { fontSize: 12 },
  listCard: { paddingVertical: 4 },
});

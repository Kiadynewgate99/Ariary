import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { ScreenHeader } from "@/components/finance/ScreenHeader";
import { CategoryBreakdown } from "@/components/finance/TransactionRow";
import { Card } from "@/components/ui/Card";
import { LineChart, ProgressRing } from "@/components/ui/charts";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { useColors } from "@/hooks/use-colors";
import { categoryTotals, monthlyExpenseSeries } from "@/lib/finance/calculations";
import { formatCurrency, formatPercent, formatVariation } from "@/lib/finance/format";
import { useFinance } from "@/lib/finance/store";
// Analyse : chaque graphique est recalculé depuis les transactions de la période choisie.
const periods = [
  { key: "1M", label: "1 mois", months: 1 },
  { key: "3M", label: "3 mois", months: 3 },
  { key: "6M", label: "6 mois", months: 6 },
  { key: "1A", label: "1 an", months: 12 },
] as const;

export default function AnalyticsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { transactions, budgets } = useFinance();
  const [periodKey, setPeriodKey] = useState<(typeof periods)[number]["key"]>("6M");
  const period = periods.find((p) => p.key === periodKey) ?? periods[2];

  const { series, periodTotal, variation, insights } = useMemo(() => {
    const seriesResult = monthlyExpenseSeries(transactions, period.months);
    const total = seriesResult.reduce((sum, m) => sum + m.total, 0);
    const last = seriesResult[seriesResult.length - 1]?.total ?? 0;
    const previous = seriesResult.length > 1 ? seriesResult[seriesResult.length - 2].total : 0;

    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - (period.months - 1), 1);
    const cutoffKey = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, "0")}`;
    const inPeriod = transactions.filter((t) => t.date.slice(0, 7) >= cutoffKey);
    const byCategory = categoryTotals(inPeriod);
    const topCategory = [...byCategory].sort((a, b) => b.amount - a.amount)[0];
    const overBudget = budgets.filter((b) => b.progress > 1).sort((a, b) => b.progress - a.progress)[0];

    const insightList: string[] = [];
    if (topCategory && topCategory.amount > 0 && total > 0) {
      insightList.push(
        `${topCategory.category} représente ${formatPercent(topCategory.amount / total)} de vos dépenses sur la période.`,
      );
    }
    if (overBudget) {
      insightList.push(`${overBudget.category} dépasse son budget de ${formatCurrency(overBudget.spent - overBudget.limit)} ce mois-ci.`);
    }
    if (insightList.length === 0) insightList.push("Continuez à suivre vos dépenses pour dégager une première tendance.");
    return { series: seriesResult, periodTotal: total, variation: formatVariation(last, previous), insights: insightList };
  }, [transactions, period.months, budgets]);

  const budgetSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const budgetLimit = budgets.reduce((sum, b) => sum + b.limit, 0);
  const budgetProgress = budgetLimit > 0 ? budgetSpent / budgetLimit : 0;
  const periodTransactions = useMemo(() => {
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - (period.months - 1), 1);
    const cutoffKey = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, "0")}`;
    return transactions.filter((t) => t.date.slice(0, 7) >= cutoffKey);
  }, [transactions, period.months]);

  return (
    <ScreenContainer safeAreaClassName="bg-background">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Analyse" subtitle="Comprenez vos habitudes financières" />

        <View style={[styles.periodRow, { backgroundColor: colors.track }]}>
          {periods.map((item) => {
            const active = periodKey === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setPeriodKey(item.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.periodChip, active && { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.periodText, { color: active ? "#FFFFFF" : colors.muted }]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Card>
          <View style={styles.cardHeading}>
            <View>
              <Text style={[styles.cardLabel, { color: colors.muted }]}>Évolution des dépenses</Text>
              <Text style={[styles.cardAmount, { color: colors.text }]}>{formatCurrency(periodTotal)}</Text>
              <Text style={[styles.cardCaption, { color: colors.muted }]}>Total sur {period.label}</Text>
            </View>
            {variation ? (
              <View style={[styles.changePill, { backgroundColor: colors.primarySoft }]}>
                <MaterialIcons name={variation.startsWith("-") ? "south-east" : "north-east"} size={14} color={colors.primary} />
                <Text style={[styles.changeText, { color: colors.primary }]}>{variation} vs mois précédent</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.chartWrap}>
            <LineChart values={series.map((m) => m.total)} color={colors.success} />
            <View style={styles.monthLabels}>
              {series.map((m) => (
                <Text key={m.key} style={[styles.monthLabel, { color: colors.muted }]}>{m.label}</Text>
              ))}
            </View>
          </View>
        </Card>

        <View>
          <SectionTitle title="Répartition par catégorie" action="Ce mois" onAction={() => setPeriodKey("1M")} />
          <Card>
            <CategoryBreakdown data={categoryTotals(periodTransactions)} centerLabel={period.label} />
          </Card>
        </View>

        <View>
          <SectionTitle title="Budget du mois" action="Gérer" onAction={() => router.push("/budgets")} />
          <Pressable onPress={() => router.push("/budgets")} accessibilityRole="button" accessibilityLabel="Voir les budgets">
            <Card>
              <View style={styles.budgetTop}>
                <View style={styles.budgetCopy}>
                  <Text style={[styles.cardLabel, { color: colors.muted }]}>Consommation globale</Text>
                  <Text style={[styles.budgetAmount, { color: colors.text }]}>{formatCurrency(budgetSpent)}</Text>
                  <Text style={[styles.cardCaption, { color: colors.muted }]}>sur {formatCurrency(budgetLimit)}</Text>
                </View>
                <View style={styles.ringWrap}>
                  <ProgressRing progress={budgetProgress} color={budgetProgress > 1 ? colors.error : colors.success} />
                  <Text style={[styles.ringText, { color: colors.text }]}>{formatPercent(budgetProgress)}</Text>
                </View>
              </View>
              <ProgressBar progress={budgetProgress} color={budgetProgress > 1 ? colors.error : colors.primary} height={8} />
            </Card>
          </Pressable>
        </View>

        <Card style={[styles.insightCard, { backgroundColor: `${colors.warning}14`, borderColor: `${colors.warning}40` }]}>
          <View style={[styles.insightIcon, { backgroundColor: `${colors.warning}26` }]}>
            <MaterialIcons name="lightbulb-outline" size={22} color={colors.warning} />
          </View>
          <View style={styles.insightCopy}>
            <Text style={[styles.insightTitle, { color: colors.text }]}>Observation</Text>
            {insights.map((text) => (
              <Text key={text} style={[styles.insightDetail, { color: colors.muted }]}>{text}</Text>
            ))}
          </View>
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 18 },
  periodRow: { flexDirection: "row", borderRadius: 15, padding: 4 },
  periodChip: { flex: 1, alignItems: "center", paddingVertical: 9, borderRadius: 12 },
  periodText: { fontSize: 11, fontWeight: "800" },
  cardHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  cardLabel: { fontSize: 12, fontWeight: "700" },
  cardAmount: { fontSize: 22, fontWeight: "900", marginTop: 6 },
  cardCaption: { fontSize: 11, marginTop: 3 },
  changePill: { flexDirection: "row", alignItems: "center", gap: 3, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 6 },
  changeText: { fontSize: 11, fontWeight: "800" },
  chartWrap: { marginTop: 22 },
  monthLabels: { flexDirection: "row", justifyContent: "space-between", marginTop: 5 },
  monthLabel: { fontSize: 10, fontWeight: "700" },
  budgetTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 17 },
  budgetCopy: { flex: 1 },
  budgetAmount: { fontSize: 21, fontWeight: "900", marginTop: 6 },
  ringWrap: { width: 72, height: 72, alignItems: "center", justifyContent: "center" },
  ringText: { position: "absolute", fontSize: 13, fontWeight: "900" },
  insightCard: { flexDirection: "row" },
  insightIcon: { width: 40, height: 40, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  insightCopy: { flex: 1, marginLeft: 11 },
  insightTitle: { fontSize: 13, fontWeight: "900" },
  insightDetail: { fontSize: 12, lineHeight: 18, marginTop: 4 },
});

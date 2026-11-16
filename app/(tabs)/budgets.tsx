import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { ScreenHeader } from "@/components/finance/ScreenHeader";
import { Card } from "@/components/ui/Card";
import { IconCircle } from "@/components/ui/IconCircle";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ProgressRing } from "@/components/ui/charts";
import { useColors } from "@/hooks/use-colors";
import { categoryMeta } from "@/lib/finance/categories";
import { formatAmountInput, formatCurrency, formatPercent, parseAmountInput } from "@/lib/finance/format";
import { useFinance } from "@/lib/finance/store";
import type { CategoryName } from "@/lib/finance/types";

// Budgets mensuels éditables : le dépensé est toujours calculé depuis les transactions.
export default function BudgetsScreen() {
  const colors = useColors();
  const { budgets, updateBudgetLimit } = useFinance();
  const [editing, setEditing] = useState<CategoryName | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalLimit = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalProgress = totalLimit > 0 ? totalSpent / totalLimit : 0;

  const colorFor = (progress: number) =>
    progress > 1 ? colors.error : progress >= 0.8 ? colors.warning : colors.success;

  const saveLimit = (category: CategoryName) => {
    const value = parseAmountInput(draft);
    if (value === null || value <= 0) return setError("Entrez une limite supérieure à zéro.");
    updateBudgetLimit(category, Math.round(value));
    setEditing(null);
    setError("");
  };

  return (
    <ScreenContainer safeAreaClassName="bg-background">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Budgets" subtitle="Vos limites mensuelles par catégorie" />

        <Card>
          <View style={styles.totalRow}>
            <View style={styles.totalCopy}>
              <Text style={[styles.cardLabel, { color: colors.muted }]}>Budget mensuel</Text>
              <Text style={[styles.totalAmount, { color: colors.text }]}>{formatCurrency(totalLimit)}</Text>
              <Text style={[styles.cardCaption, { color: colors.muted }]}>
                {formatCurrency(totalSpent)} dépensés · reste {formatCurrency(Math.max(0, totalLimit - totalSpent))}
              </Text>
            </View>
            <View style={styles.ringWrap}>
              <ProgressRing progress={totalProgress} size={80} strokeWidth={8} color={colorFor(totalProgress)} />
              <Text style={[styles.ringText, { color: colors.text }]}>{formatPercent(totalProgress)}</Text>
            </View>
          </View>
          <ProgressBar progress={totalProgress} color={colorFor(totalProgress)} height={8} />
        </Card>

        <Text style={[styles.sectionLabel, { color: colors.text }]}>Par catégorie</Text>

        <Card style={styles.listCard}>
          {budgets.map((budget, index) => {
            const meta = categoryMeta[budget.category];
            const isEditing = editing === budget.category;
            return (
              <View key={budget.category} style={index > 0 ? { borderTopWidth: 1, borderTopColor: colors.border } : undefined}>
                <Pressable
                  onPress={() => { setEditing(isEditing ? null : budget.category); setDraft(formatAmountInput(String(budget.limit))); setError(""); }}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isEditing }}
                  accessibilityLabel={`${budget.category}, ${formatCurrency(budget.spent)} sur ${formatCurrency(budget.limit)}`}
                  style={styles.row}
                >
                  <IconCircle icon={meta.icon} color={meta.color} background={`${meta.color}26`} />
                  <View style={styles.rowCopy}>
                    <Text style={[styles.categoryName, { color: colors.text }]}>{budget.category}</Text>
                    <Text style={[styles.categoryDetail, { color: colors.muted }]}>
                      {formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}
                    </Text>
                    <View style={styles.barWrap}>
                      <ProgressBar progress={budget.progress} color={colorFor(budget.progress)} height={6} />
                    </View>
                    <Text style={[styles.remaining, { color: budget.remaining < 0 ? colors.error : colors.muted }]}>
                      {budget.remaining >= 0
                        ? `Reste ${formatCurrency(budget.remaining)}`
                        : `Dépassé de ${formatCurrency(Math.abs(budget.remaining))}`}
                    </Text>
                  </View>
                  <Text style={[styles.percent, { color: colors.text }]}>{formatPercent(budget.progress)}</Text>
                </Pressable>
                {isEditing ? (
                  <View style={styles.editor}>
                    <TextInput
                      value={draft}
                      onChangeText={(value) => { setDraft(formatAmountInput(value)); setError(""); }}
                      keyboardType="numeric"
                      accessibilityLabel={`Nouvelle limite ${budget.category}`}
                      placeholder="Nouvelle limite"
                      placeholderTextColor={colors.muted}
                      style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
                    />
                    <Text style={[styles.currency, { color: colors.muted }]}>Ar</Text>
                    <Pressable onPress={() => saveLimit(budget.category)} accessibilityRole="button" style={[styles.saveButton, { backgroundColor: colors.primary }]}>
                      <Text style={styles.saveText}>Enregistrer</Text>
                    </Pressable>
                  </View>
                ) : null}
                {isEditing && error ? <Text accessibilityRole="alert" style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
              </View>
            );
          })}
        </Card>

        <Text style={[styles.hint, { color: colors.muted }]}>
          Touchez une catégorie pour modifier sa limite. Le montant dépensé suit automatiquement vos transactions du mois.
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 16 },
  totalRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  totalCopy: { flex: 1 },
  cardLabel: { fontSize: 12, fontWeight: "700" },
  totalAmount: { fontSize: 24, fontWeight: "900", marginTop: 6 },
  cardCaption: { fontSize: 11, marginTop: 4, lineHeight: 16 },
  ringWrap: { width: 80, height: 80, alignItems: "center", justifyContent: "center" },
  ringText: { position: "absolute", fontSize: 15, fontWeight: "900" },
  sectionLabel: { fontSize: 17, fontWeight: "800", marginTop: 2 },
  listCard: { paddingVertical: 4 },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 14, minHeight: 48 },
  rowCopy: { flex: 1, marginLeft: 11 },
  categoryName: { fontSize: 14, fontWeight: "800" },
  categoryDetail: { fontSize: 11, marginTop: 3 },
  barWrap: { marginTop: 8, marginRight: 10 },
  remaining: { fontSize: 11, marginTop: 5, fontWeight: "700" },
  percent: { fontSize: 13, fontWeight: "900" },
  editor: { flexDirection: "row", alignItems: "center", gap: 8, paddingBottom: 14, paddingLeft: 53 },
  input: { flex: 1, height: 44, borderWidth: 1, borderRadius: 13, paddingHorizontal: 12, fontSize: 13 },
  currency: { fontSize: 12, fontWeight: "800" },
  saveButton: { height: 44, borderRadius: 13, paddingHorizontal: 14, alignItems: "center", justifyContent: "center" },
  saveText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
  error: { fontSize: 12, fontWeight: "700", paddingLeft: 53, paddingBottom: 10 },
  hint: { fontSize: 12, lineHeight: 18 },
});

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ScreenContainer } from "@/components/screen-container";
import { Card } from "@/components/ui/Card";
import { IconCircle } from "@/components/ui/IconCircle";
import { useColors } from "@/hooks/use-colors";
import { categoryMeta } from "@/lib/finance/categories";
import { accountKindMeta, accountKinds, createDefaultAccounts, presetBudgetLimits } from "@/lib/finance/defaults";
import { formatAmountInput, parseAmountInput } from "@/lib/finance/format";
import { useFinance } from "@/lib/finance/store";
import { useSession } from "@/lib/session-store";
import type { AccountKind, BudgetLimit, CategoryName, SavingsGoal } from "@/lib/finance/types";

// Premier lancement d'un compte : tout part de zéro, l'utilisateur pose ses bases en 3 étapes courtes.
const steps = ["Vos comptes", "Vos budgets", "Votre objectif"] as const;

export default function SetupScreen() {
  const colors = useColors();
  const router = useRouter();
  const { completeSetup } = useFinance();
  const { session } = useSession();
  const firstName = session?.displayName.trim().split(/\s+/)[0] ?? "";

  const [step, setStep] = useState(0);
  const [balances, setBalances] = useState<Record<AccountKind, string>>({ Cash: "", Bank: "", MVola: "", "Orange Money": "" });
  const [limits, setLimits] = useState<Record<CategoryName, string>>(() =>
    Object.fromEntries(presetBudgetLimits.map((b) => [b.category, formatAmountInput(String(b.limit))])) as Record<CategoryName, string>,
  );
  const [hasGoal, setHasGoal] = useState(false);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [error, setError] = useState("");

  const isLast = step === steps.length - 1;

  const finish = (skipAll = false) => {
    const parsedBalances = {} as Partial<Record<AccountKind, number>>;
    for (const kind of accountKinds) {
      const raw = skipAll ? "" : balances[kind];
      const value = raw.trim() === "" ? 0 : parseAmountInput(raw);
      if (value === null || value < 0) return setError(`Solde invalide pour ${accountKindMeta[kind].name}.`);
      parsedBalances[kind] = Math.round(value);
    }
    const budgetLimits: BudgetLimit[] = [];
    for (const preset of presetBudgetLimits) {
      const raw = skipAll ? "" : limits[preset.category];
      const value = raw.trim() === "" ? preset.limit : parseAmountInput(raw);
      if (value === null || value <= 0) return setError(`Limite invalide pour ${preset.category}.`);
      budgetLimits.push({ category: preset.category, limit: Math.round(value) });
    }

    let savingsGoal: SavingsGoal | null = null;
    if (!skipAll && hasGoal) {
      const target = parseAmountInput(goalTarget);
      if (!goalTitle.trim()) return setError("Donnez un nom à votre objectif.");
      if (target === null || target <= 0) return setError("Indiquez un montant cible pour l'objectif.");
      savingsGoal = { title: goalTitle.trim(), saved: 0, target: Math.round(target), deadline: "À votre rythme" };
    }

    completeSetup({ accounts: createDefaultAccounts(parsedBalances), budgetLimits, savingsGoal });
    router.replace("/");
  };

  const next = () => {
    if (step === 0) {
      for (const kind of accountKinds) {
        const raw = balances[kind];
        if (raw.trim() !== "") {
          const value = parseAmountInput(raw);
          if (value === null || value < 0) return setError(`Solde invalide pour ${accountKindMeta[kind].name}.`);
        }
      }
    }
    setError("");
    if (isLast) finish();
    else setStep(step + 1);
  };

  const inputStyle = { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text };

  return (
    <ScreenContainer safeAreaClassName="bg-background">
      <SafeAreaView edges={["left", "right"]} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={[styles.title, { color: colors.text }]}>Bienvenue{firstName ? `, ${firstName}` : ""}</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Votre compte démarre à zéro. Posez vos bases en une minute, tout reste sur cet appareil.
          </Text>

          <View style={styles.progressRow}>
            {steps.map((label, i) => (
              <View key={label} style={[styles.progressSegment, { backgroundColor: i <= step ? colors.primary : colors.track }]} />
            ))}
          </View>
          <Text style={[styles.stepLabel, { color: colors.muted }]}>Étape {step + 1} sur {steps.length} · {steps[step]}</Text>

          {step === 0 ? (
            <Card>
              <Text style={[styles.cardHint, { color: colors.muted }]}>
                Indiquez le solde actuel de chaque compte (0 si vous préférez tout saisir au fur et à mesure).
              </Text>
              {accountKinds.map((kind) => (
                <View key={kind} style={styles.row}>
                  <IconCircle icon={accountKindMeta[kind].icon} color={accountKindMeta[kind].color} background={`${accountKindMeta[kind].color}26`} />
                  <View style={styles.rowCopy}>
                    <Text style={[styles.rowName, { color: colors.text }]}>{accountKindMeta[kind].name}</Text>
                    <Text style={[styles.rowDetail, { color: colors.muted }]}>{accountKindMeta[kind].detail}</Text>
                  </View>
                  <TextInput
                    value={balances[kind]}
                    onChangeText={(value) => { setBalances((c) => ({ ...c, [kind]: formatAmountInput(value) })); setError(""); }}
                    placeholder="0"
                    placeholderTextColor={colors.muted}
                    keyboardType="numeric"
                    accessibilityLabel={`Solde initial ${accountKindMeta[kind].name}`}
                    style={[styles.amountInput, inputStyle]}
                  />
                  <Text style={[styles.currency, { color: colors.muted }]}>Ar</Text>
                </View>
              ))}
            </Card>
          ) : null}

          {step === 1 ? (
            <Card>
              <Text style={[styles.cardHint, { color: colors.muted }]}>
                Vos limites mensuelles par catégorie. Modifiables à tout moment dans l'écran Budgets.
              </Text>
              {presetBudgetLimits.map((budget) => (
                <View key={budget.category} style={styles.row}>
                  <IconCircle icon={categoryMeta[budget.category].icon} color={categoryMeta[budget.category].color} background={`${categoryMeta[budget.category].color}26`} />
                  <Text style={[styles.rowNameFlex, { color: colors.text }]}>{budget.category}</Text>
                  <TextInput
                    value={limits[budget.category]}
                    onChangeText={(value) => { setLimits((c) => ({ ...c, [budget.category]: formatAmountInput(value) })); setError(""); }}
                    placeholder="0"
                    placeholderTextColor={colors.muted}
                    keyboardType="numeric"
                    accessibilityLabel={`Limite mensuelle ${budget.category}`}
                    style={[styles.amountInput, inputStyle]}
                  />
                  <Text style={[styles.currency, { color: colors.muted }]}>Ar</Text>
                </View>
              ))}
            </Card>
          ) : null}

          {step === 2 ? (
            <Card>
              <View style={styles.rowBetween}>
                <View style={styles.rowCopy}>
                  <Text style={[styles.rowName, { color: colors.text }]}>Objectif d'épargne</Text>
                  <Text style={[styles.rowDetail, { color: colors.muted }]}>Optionnel, vous pourrez le définir plus tard.</Text>
                </View>
                <Switch value={hasGoal} onValueChange={setHasGoal} accessibilityLabel="Définir un objectif dès maintenant" trackColor={{ false: colors.border, true: colors.primary }} />
              </View>
              {hasGoal ? (
                <>
                  <Text style={[styles.label, { color: colors.text }]}>Nom de l'objectif</Text>
                  <TextInput value={goalTitle} onChangeText={(v) => { setGoalTitle(v); setError(""); }} placeholder="Ordinateur portable" placeholderTextColor={colors.muted} accessibilityLabel="Nom de l'objectif" style={[styles.textInput, inputStyle]} />
                  <Text style={[styles.label, { color: colors.text }]}>Montant cible</Text>
                  <TextInput value={goalTarget} onChangeText={(v) => { setGoalTarget(formatAmountInput(v)); setError(""); }} placeholder="500 000" placeholderTextColor={colors.muted} keyboardType="numeric" accessibilityLabel="Montant cible de l'objectif" style={[styles.textInput, inputStyle]} />
                </>
              ) : null}
            </Card>
          ) : null}

          {error ? <Text accessibilityRole="alert" style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

          <Pressable onPress={next} accessibilityRole="button" style={[styles.primaryButton, { backgroundColor: colors.primary }]}>
            <Text style={styles.primaryButtonText}>{isLast ? "Commencer" : "Continuer"}</Text>
            <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
          </Pressable>

          <View style={styles.secondaryRow}>
            {step > 0 ? (
              <Pressable onPress={() => setStep(step - 1)} accessibilityRole="button" style={styles.secondaryButton}>
                <Text style={[styles.secondaryText, { color: colors.muted }]}>Retour</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => finish(true)} accessibilityRole="button" style={styles.secondaryButton}>
              <Text style={[styles.secondaryText, { color: colors.primary }]}>Tout passer (démarrer à zéro)</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 14 },
  title: { fontSize: 28, fontWeight: "900", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, lineHeight: 19, marginTop: 6 },
  progressRow: { flexDirection: "row", gap: 6, marginTop: 8 },
  progressSegment: { flex: 1, height: 6, borderRadius: 3 },
  stepLabel: { fontSize: 12, fontWeight: "700" },
  cardHint: { fontSize: 12, lineHeight: 17, marginBottom: 8 },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 10, gap: 10 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowCopy: { flex: 1 },
  rowName: { fontSize: 14, fontWeight: "800" },
  rowNameFlex: { flex: 1, fontSize: 14, fontWeight: "800" },
  rowDetail: { fontSize: 11, marginTop: 3 },
  amountInput: { width: 118, height: 44, borderWidth: 1, borderRadius: 13, paddingHorizontal: 12, fontSize: 14, textAlign: "right" },
  currency: { fontSize: 12, fontWeight: "800", width: 22 },
  label: { fontSize: 12, fontWeight: "800", marginTop: 14, marginBottom: 8 },
  textInput: { height: 48, borderWidth: 1, borderRadius: 15, paddingHorizontal: 14, fontSize: 13 },
  error: { fontSize: 13, fontWeight: "700" },
  primaryButton: { height: 52, borderRadius: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 6 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },
  secondaryRow: { flexDirection: "row", justifyContent: "space-between" },
  secondaryButton: { minHeight: 44, justifyContent: "center", paddingHorizontal: 8 },
  secondaryText: { fontSize: 13, fontWeight: "800" },
});

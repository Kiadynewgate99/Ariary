import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { useColors } from "@/hooks/use-colors";
import { categoryMeta, categoryNames } from "@/lib/finance/categories";
import { formatAmountInput, formatCurrency, formatDateInput, parseAmountInput, parseDateInput, toIsoDate } from "@/lib/finance/format";
import { useFinance } from "@/lib/finance/store";
import type { CategoryName, TransactionType } from "@/lib/finance/types";

// Feuille d'ajout : validation locale complète avant écriture dans le store.
export function AddTransactionModal() {
  const colors = useColors();
  const { isAddOpen, closeAdd, addTransaction, accounts } = useFinance();
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<CategoryName>("Alimentation");
  const [accountId, setAccountId] = useState<string>("cash");
  const [description, setDescription] = useState("");
  const [dateInput, setDateInput] = useState(() => formatDateInput(toIsoDate(new Date())));
  const [error, setError] = useState("");

  useEffect(() => {
    if (accounts.length && !accounts.some((a) => a.id === accountId)) setAccountId(accounts[0].id);
  }, [accounts, accountId]);

  const selectedAccount = accounts.find((a) => a.id === accountId);
  const parsedAmount = parseAmountInput(amount);
  const insufficientBalance =
    type === "expense" && parsedAmount !== null && selectedAccount !== undefined && parsedAmount > selectedAccount.balance;

  const resetForm = () => {
    setAmount("");
    setDescription("");
    setDateInput(formatDateInput(toIsoDate(new Date())));
    setError("");
    setType("expense");
    setCategory("Alimentation");
    if (accounts[0]) setAccountId(accounts[0].id);
  };

  const submit = () => {
    const numericAmount = parseAmountInput(amount);
    if (numericAmount === null || numericAmount <= 0) return setError("Entrez un montant supérieur à zéro.");
    const isoDate = parseDateInput(dateInput);
    if (!isoDate) return setError("Date invalide, utilisez le format JJ/MM/AAAA.");
    if (isoDate > toIsoDate(new Date())) return setError("La date ne peut pas être dans le futur.");
    if (!selectedAccount) return setError("Choisissez un compte.");
    addTransaction({ amount: Math.round(numericAmount), type, category, accountId: selectedAccount.id, description, date: isoDate });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    resetForm();
    closeAdd();
  };

  return (
    <Modal visible={isAddOpen} animationType="slide" transparent onRequestClose={closeAdd}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={[styles.sheet, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: colors.text }]}>Ajouter une transaction</Text>
              <Text style={[styles.subtitle, { color: colors.muted }]}>Enregistré localement sur cet appareil</Text>
            </View>
            <Pressable onPress={closeAdd} accessibilityRole="button" accessibilityLabel="Fermer" style={[styles.close, { backgroundColor: colors.track }]}>
              <MaterialIcons name="close" size={22} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={[styles.segment, { backgroundColor: colors.track }]}>
              <SegmentButton label="Dépense" active={type === "expense"} onPress={() => setType("expense")} />
              <SegmentButton label="Revenu" active={type === "income"} onPress={() => setType("income")} />
            </View>

            <Text style={[styles.label, { color: colors.text }]}>Montant</Text>
            <View style={[styles.inputBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                value={amount}
                onChangeText={(value) => { setAmount(formatAmountInput(value)); setError(""); }}
                placeholder="25 000"
                placeholderTextColor={colors.muted}
                keyboardType="numeric"
                accessibilityLabel="Montant en Ariary"
                style={[styles.amountInput, { color: colors.text }]}
              />
              <Text style={[styles.currency, { color: colors.muted }]}>Ar</Text>
            </View>

            <Text style={[styles.label, { color: colors.text }]}>Catégorie</Text>
            <View style={styles.chips}>
              {categoryNames.map((item) => (
                <Chip
                  key={item}
                  label={item}
                  icon={categoryMeta[item].icon}
                  active={category === item}
                  onPress={() => setCategory(item)}
                />
              ))}
            </View>

            <Text style={[styles.label, { color: colors.text }]}>Compte</Text>
            {accounts.length === 0 ? (
              <Text style={[styles.warning, { color: colors.warning }]}>Aucun compte : créez-en un dans l'écran Mes comptes.</Text>
            ) : null}
            <View style={styles.chips}>
              {accounts.map((account) => (
                <Chip
                  key={account.id}
                  label={`${account.name} · ${formatCurrency(account.balance)}`}
                  icon={account.kind === "Bank" ? "account-balance" : "account-balance-wallet"}
                  active={accountId === account.id}
                  onPress={() => setAccountId(account.id)}
                />
              ))}
            </View>
            {insufficientBalance ? (
              <Text style={[styles.warning, { color: colors.warning }]}>
                Attention : cette dépense dépassera le solde de {selectedAccount?.name}.
              </Text>
            ) : null}

            <Text style={[styles.label, { color: colors.text }]}>Description (optionnel)</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Achat au marché"
              placeholderTextColor={colors.muted}
              accessibilityLabel="Description"
              style={[styles.textInput, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
            />

            <Text style={[styles.label, { color: colors.text }]}>Date</Text>
            <TextInput
              value={dateInput}
              onChangeText={(value) => { setDateInput(value); setError(""); }}
              placeholder="JJ/MM/AAAA"
              placeholderTextColor={colors.muted}
              keyboardType="numeric"
              accessibilityLabel="Date au format jour mois année"
              style={[styles.textInput, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
            />

            {error ? <Text accessibilityRole="alert" style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

            <Pressable onPress={submit} accessibilityRole="button" style={[styles.submit, { backgroundColor: colors.primary }]}>
              <Text style={styles.submitText}>Enregistrer</Text>
            </Pressable>
            <Pressable onPress={closeAdd} accessibilityRole="button" style={styles.cancel}>
              <Text style={[styles.cancelText, { color: colors.muted }]}>Annuler</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function SegmentButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[styles.segmentButton, active && { backgroundColor: colors.primary }]}
    >
      <Text style={[styles.segmentText, { color: active ? "#FFFFFF" : colors.muted }]}>{label}</Text>
    </Pressable>
  );
}

function Chip({ label, icon, active, onPress }: { label: string; icon: string; active: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[
        styles.chip,
        { backgroundColor: active ? colors.primarySoft : colors.surface, borderColor: active ? colors.primary : colors.border },
      ]}
    >
      <MaterialIcons name={icon as never} size={18} color={active ? colors.primary : colors.muted} />
      <Text style={[styles.chipText, { color: active ? colors.primary : colors.muted }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(16, 32, 25, 0.32)" },
  sheet: { maxHeight: "92%", borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 20 },
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 21, fontWeight: "900" },
  subtitle: { fontSize: 11, marginTop: 5 },
  close: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  form: { paddingHorizontal: 20, paddingBottom: 28, gap: 10 },
  segment: { flexDirection: "row", borderRadius: 15, padding: 4, marginBottom: 7 },
  segmentButton: { flex: 1, alignItems: "center", paddingVertical: 11, borderRadius: 12 },
  segmentText: { fontSize: 12, fontWeight: "800" },
  label: { fontSize: 12, fontWeight: "800", marginTop: 7 },
  inputBox: { height: 58, borderWidth: 1, borderRadius: 15, flexDirection: "row", alignItems: "center", paddingHorizontal: 15 },
  amountInput: { flex: 1, fontSize: 24, fontWeight: "900" },
  currency: { fontSize: 13, fontWeight: "800" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderRadius: 13, paddingHorizontal: 10, paddingVertical: 9 },
  chipText: { fontSize: 11, fontWeight: "700" },
  warning: { fontSize: 12, fontWeight: "700" },
  textInput: { height: 48, borderWidth: 1, borderRadius: 15, paddingHorizontal: 14, fontSize: 13 },
  error: { fontSize: 12, fontWeight: "700" },
  submit: { height: 50, borderRadius: 15, alignItems: "center", justifyContent: "center", marginTop: 10 },
  submitText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },
  cancel: { height: 44, alignItems: "center", justifyContent: "center" },
  cancelText: { fontSize: 13, fontWeight: "800" },
});

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { ScreenHeader } from "@/components/finance/ScreenHeader";
import { TransactionRow } from "@/components/finance/TransactionRow";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconCircle } from "@/components/ui/IconCircle";
import { useColors } from "@/hooks/use-colors";
import { formatAmountInput, formatCurrency, parseAmountInput } from "@/lib/finance/format";
import { useFinance } from "@/lib/finance/store";
import { accountKindMeta, accountKinds } from "@/lib/finance/defaults";
import type { AccountKind } from "@/lib/finance/types";

const kindMeta = accountKindMeta;
const kinds = accountKinds;

// Mes comptes : déplier un compte affiche ses derniers mouvements.
export default function AccountsScreen() {
  const colors = useColors();
  const { accounts, transactions, totalBalance, addAccount } = useFinance();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<AccountKind>("Cash");
  const [balance, setBalance] = useState("");
  const [error, setError] = useState("");

  const recentByAccount = useMemo(() => {
    const map = new Map<string, typeof transactions>();
    for (const tx of transactions) {
      const list = map.get(tx.accountId) ?? [];
      if (list.length < 3) list.push(tx);
      map.set(tx.accountId, list);
    }
    return map;
  }, [transactions]);

  const submitAccount = () => {
    if (!name.trim()) return setError("Donnez un nom au compte.");
    const amount = balance === "" ? 0 : parseAmountInput(balance);
    if (amount === null || amount < 0) return setError("Solde initial invalide.");
    addAccount({ name: name.trim(), kind, balance: Math.round(amount) });
    setName(""); setBalance(""); setError(""); setIsCreating(false);
  };

  return (
    <ScreenContainer safeAreaClassName="bg-background">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Mes comptes"
          subtitle="Cash, banque et mobile money"
          action={
            <Pressable
              onPress={() => setIsCreating((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel="Ajouter un compte"
              style={[styles.addButton, { backgroundColor: colors.primary }]}
            >
              <MaterialIcons name={isCreating ? "close" : "add"} size={22} color="#FFFFFF" />
            </Pressable>
          }
        />

        <Card style={[styles.totalCard, { backgroundColor: colors.primary, borderColor: colors.primary }]}>
          <Text style={[styles.totalLabel, { color: colors.primarySoft }]}>Solde total</Text>
          <Text style={styles.totalAmount}>{formatCurrency(totalBalance)}</Text>
          <Text style={[styles.totalCaption, { color: colors.primarySoft }]}>{accounts.length} compte{accounts.length > 1 ? "s" : ""}</Text>
        </Card>

        {isCreating ? (
          <Card style={styles.formCard}>
            <Text style={[styles.formTitle, { color: colors.text }]}>Nouveau compte</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Nom du compte"
              placeholderTextColor={colors.muted}
              accessibilityLabel="Nom du compte"
              style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
            />
            <View style={styles.chips}>
              {kinds.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setKind(item)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: kind === item }}
                  style={[styles.chip, { backgroundColor: kind === item ? colors.primarySoft : colors.surface, borderColor: kind === item ? colors.primary : colors.border }]}
                >
                  <MaterialIcons name={kindMeta[item].icon as never} size={16} color={kind === item ? colors.primary : colors.muted} />
                  <Text style={[styles.chipText, { color: kind === item ? colors.primary : colors.muted }]}>{item}</Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              value={balance}
              onChangeText={(value) => setBalance(formatAmountInput(value))}
              placeholder="Solde initial (optionnel)"
              placeholderTextColor={colors.muted}
              keyboardType="numeric"
              accessibilityLabel="Solde initial"
              style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
            />
            {error ? <Text accessibilityRole="alert" style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
            <Pressable onPress={submitAccount} accessibilityRole="button" style={[styles.submit, { backgroundColor: colors.primary }]}>
              <Text style={styles.submitText}>Créer le compte</Text>
            </Pressable>
          </Card>
        ) : null}

        {accounts.length === 0 ? (
          <EmptyState title="Aucun compte" detail="Créez votre premier compte avec le bouton + ci-dessus." />
        ) : null}
        <Card style={styles.listCard}>
          {accounts.map((account, index) => {
            const expanded = expandedId === account.id;
            const meta = kindMeta[account.kind];
            const recent = recentByAccount.get(account.id) ?? [];
            return (
              <View key={account.id} style={index > 0 ? [styles.rowWrap, { borderTopWidth: 1, borderTopColor: colors.border }] : styles.rowWrap}>
                <Pressable
                  onPress={() => setExpandedId(expanded ? null : account.id)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  accessibilityLabel={`${account.name}, ${formatCurrency(account.balance)}`}
                  style={styles.row}
                >
                  <IconCircle icon={meta.icon} color={meta.color} background={`${meta.color}26`} size={44} />
                  <View style={styles.rowCopy}>
                    <Text style={[styles.accountName, { color: colors.text }]}>{account.name}</Text>
                    <Text style={[styles.accountDetail, { color: colors.muted }]}>{account.detail}</Text>
                  </View>
                  <Text style={[styles.accountBalance, { color: account.balance < 0 ? colors.error : colors.text }]}>
                    {formatCurrency(account.balance)}
                  </Text>
                  <MaterialIcons name={expanded ? "expand-less" : "chevron-right"} size={20} color={colors.muted} />
                </Pressable>
                {expanded ? (
                  <View style={[styles.expanded, { borderTopColor: colors.border }]}>
                    {recent.length === 0 ? (
                      <Text style={[styles.emptyText, { color: colors.muted }]}>Aucun mouvement sur ce compte.</Text>
                    ) : (
                      recent.map((tx) => <TransactionRow key={tx.id} transaction={tx} accountName={account.name} />)
                    )}
                  </View>
                ) : null}
              </View>
            );
          })}
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 16 },
  addButton: { width: 44, height: 44, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  totalCard: { padding: 20 },
  totalLabel: { fontSize: 13, fontWeight: "700" },
  totalAmount: { color: "#FFFFFF", fontSize: 28, fontWeight: "900", marginTop: 6 },
  totalCaption: { fontSize: 11, marginTop: 6 },
  formCard: { gap: 10 },
  formTitle: { fontSize: 15, fontWeight: "800" },
  input: { height: 48, borderWidth: 1, borderRadius: 15, paddingHorizontal: 14, fontSize: 13 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderRadius: 13, paddingHorizontal: 10, paddingVertical: 9 },
  chipText: { fontSize: 11, fontWeight: "700" },
  error: { fontSize: 12, fontWeight: "700" },
  submit: { height: 48, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  submitText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },
  listCard: { paddingVertical: 4 },
  rowWrap: {},
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 13, minHeight: 48 },
  rowCopy: { flex: 1, marginLeft: 11 },
  accountName: { fontSize: 14, fontWeight: "800" },
  accountDetail: { fontSize: 11, marginTop: 3 },
  accountBalance: { fontSize: 13, fontWeight: "800", marginRight: 4 },
  expanded: { borderTopWidth: 1, paddingTop: 4, paddingBottom: 6 },
  emptyText: { fontSize: 12, paddingVertical: 10 },
});

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMemo, useState } from "react";
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { ScreenHeader } from "@/components/finance/ScreenHeader";
import { TransactionRow } from "@/components/finance/TransactionRow";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useColors } from "@/hooks/use-colors";
import { filterTransactions, groupTransactionsByDay } from "@/lib/finance/calculations";
import { formatSignedCurrency } from "@/lib/finance/format";
import { useFinance } from "@/lib/finance/store";
import type { TransactionType } from "@/lib/finance/types";

type Filter = "all" | TransactionType;
const filters: { key: Filter; label: string }[] = [
  { key: "all", label: "Tous" },
  { key: "income", label: "Revenus" },
  { key: "expense", label: "Dépenses" },
];

// Historique groupé par jour, avec recherche et filtre de type.
export default function TransactionsScreen() {
  const colors = useColors();
  const { transactions, accounts, accountName, openAdd } = useFinance();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  // SectionList attend le champ `data` par section (notre domaine utilise `items`).
  const sections = useMemo(
    () =>
      groupTransactionsByDay(filterTransactions(transactions, accounts, { query, type: filter })).map((group) => ({
        key: group.key,
        label: group.label,
        net: group.net,
        data: group.items,
      })),
    [transactions, accounts, query, filter],
  );
  const totalCount = sections.reduce((sum, section) => sum + section.data.length, 0);

  return (
    <ScreenContainer safeAreaClassName="bg-background">
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <ScreenHeader
              title="Transactions"
              subtitle="Retrouvez tous vos mouvements"
              action={
                <Pressable onPress={openAdd} accessibilityRole="button" accessibilityLabel="Ajouter une transaction" style={[styles.addButton, { backgroundColor: colors.primary }]}>
                  <MaterialIcons name="add" size={22} color="#FFFFFF" />
                </Pressable>
              }
            />
            <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <MaterialIcons name="search" size={20} color={colors.muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Rechercher une transaction"
                placeholderTextColor={colors.muted}
                accessibilityLabel="Rechercher une transaction"
                style={[styles.searchInput, { color: colors.text }]}
              />
              {query ? (
                <Pressable onPress={() => setQuery("")} accessibilityRole="button" accessibilityLabel="Effacer la recherche" hitSlop={8}>
                  <MaterialIcons name="close" size={18} color={colors.muted} />
                </Pressable>
              ) : null}
            </View>
            <View style={styles.filterRow}>
              {filters.map((item) => (
                <FilterChip key={item.key} label={item.label} active={filter === item.key} onPress={() => setFilter(item.key)} />
              ))}
              <Text style={[styles.count, { color: colors.muted }]}>{totalCount} mouvement{totalCount > 1 ? "s" : ""}</Text>
            </View>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{section.label}</Text>
            <Text style={[styles.sectionNet, { color: section.net >= 0 ? colors.primary : colors.muted }]}>
              {formatSignedCurrency(Math.abs(section.net), section.net >= 0 ? "income" : "expense")}
            </Text>
          </View>
        )}
        renderItem={({ item, section }) => (
          <Card style={styles.itemCard}>
            <TransactionRow transaction={item} accountName={accountName(item.accountId)} showDate={false} />
            <Text style={[styles.itemMeta, { color: colors.muted }]}>{section.label} à {item.time}</Text>
          </Card>
        )}
        ListEmptyComponent={<EmptyState title="Aucune transaction" detail="Essayez une autre recherche ou ajoutez votre premier mouvement." />}
      />
    </ScreenContainer>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[styles.chip, { backgroundColor: active ? colors.primary : colors.track }]}
    >
      <Text style={[styles.chipText, { color: active ? "#FFFFFF" : colors.muted }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, gap: 10 },
  headerBlock: { gap: 18, marginBottom: 8 },
  addButton: { width: 44, height: 44, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  searchBox: { height: 48, borderWidth: 1, borderRadius: 15, flexDirection: "row", alignItems: "center", paddingHorizontal: 14 },
  searchInput: { flex: 1, fontSize: 13, marginLeft: 9 },
  filterRow: { flexDirection: "row", alignItems: "center", gap: 9 },
  chip: { borderRadius: 14, paddingHorizontal: 15, paddingVertical: 9 },
  chipText: { fontSize: 12, fontWeight: "800" },
  count: { marginLeft: "auto", fontSize: 11, fontWeight: "700" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 10, paddingBottom: 2 },
  sectionTitle: { fontSize: 13, fontWeight: "800" },
  sectionNet: { fontSize: 12, fontWeight: "800" },
  itemCard: { paddingVertical: 4 },
  itemMeta: { fontSize: 10, marginLeft: 53, marginBottom: 6 },
});

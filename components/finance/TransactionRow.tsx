import { StyleSheet, Text, View } from "react-native";

import { CategoryDonut } from "@/components/ui/charts";
import { IconCircle } from "@/components/ui/IconCircle";
import { categoryMeta } from "@/lib/finance/categories";
import { formatCurrency, formatDateLabel, formatSignedCurrency, formatPercent } from "@/lib/finance/format";
import { useColors } from "@/hooks/use-colors";
import type { Transaction } from "@/lib/finance/types";

// Ligne de transaction unique, réutilisée par l'accueil, l'historique et les comptes.
export function TransactionRow({
  transaction,
  accountName,
  showDate = true,
}: {
  transaction: Transaction;
  accountName: string;
  showDate?: boolean;
}) {
  const colors = useColors();
  const meta = categoryMeta[transaction.category];
  const signed = formatSignedCurrency(transaction.amount, transaction.type);
  return (
    <View
      style={styles.row}
      accessibilityLabel={`${transaction.description}, ${signed}, ${transaction.category}, ${accountName}`}
    >
      <IconCircle icon={meta.icon} color={meta.color} background={`${meta.color}26`} size={42} />
      <View style={styles.info}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{transaction.description}</Text>
        <Text style={[styles.meta, { color: colors.muted }]}>
          {transaction.category} · {accountName}
        </Text>
        {showDate ? (
          <Text style={[styles.meta, { color: colors.muted }]}>
            {formatDateLabel(transaction.date)} à {transaction.time}
          </Text>
        ) : null}
      </View>
      <View style={styles.amountBox}>
        <Text style={[styles.amount, { color: transaction.type === "income" ? colors.primary : colors.text }]}>{signed}</Text>
        <Text style={[styles.type, { color: colors.muted }]}>{transaction.type === "income" ? "Revenu" : "Dépense"}</Text>
      </View>
    </View>
  );
}

/** Donut + légende triée, partagée entre accueil et analyse. */
export function CategoryBreakdown({
  data,
  centerLabel,
}: {
  data: { category: string; amount: number; color: string }[];
  centerLabel: string;
}) {
  const colors = useColors();
  const total = data.reduce((sum, item) => sum + item.amount, 0);
  const visible = [...data].filter((item) => item.amount > 0).sort((a, b) => b.amount - a.amount).slice(0, 4);
  return (
    <View style={styles.breakdown}>
      <CategoryDonut data={data} centerLabel={centerLabel} />
      <View style={styles.legend}>
        {visible.length === 0 ? (
          <Text style={{ color: colors.muted, fontSize: 12 }}>Aucune dépense sur cette période.</Text>
        ) : (
          visible.map((item) => (
            <View key={item.category} style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: item.color }]} />
              <Text style={[styles.legendName, { color: colors.muted }]}>{item.category}</Text>
              <Text style={[styles.legendValue, { color: colors.text }]}>{formatPercent(total ? item.amount / total : 0)}</Text>
            </View>
          ))
        )}
        <Text style={[styles.legendTotal, { color: colors.muted }]}>
          Total {formatCurrency(total)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 12 },
  info: { flex: 1, marginLeft: 11 },
  title: { fontSize: 14, fontWeight: "800" },
  meta: { fontSize: 11, marginTop: 3 },
  amountBox: { alignItems: "flex-end", marginLeft: 8 },
  amount: { fontSize: 13, fontWeight: "900" },
  type: { fontSize: 10, marginTop: 3 },
  breakdown: { flexDirection: "row", alignItems: "center", gap: 16 },
  legend: { flex: 1, gap: 11 },
  legendRow: { flexDirection: "row", alignItems: "center" },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  legendName: { fontSize: 12, flex: 1 },
  legendValue: { fontSize: 12, fontWeight: "800" },
  legendTotal: { fontSize: 11, marginTop: 2 },
});

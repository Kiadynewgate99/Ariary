import { StyleSheet, Text } from "react-native";

import { useColors } from "@/hooks/use-colors";
import { Card } from "./Card";
import { IconCircle } from "./IconCircle";

// État vide générique : jamais un écran blanc quand une liste est filtrée à zéro.
export function EmptyState({ title, detail }: { title: string; detail: string }) {
  const colors = useColors();
  return (
    <Card style={styles.card}>
      <IconCircle icon="search-off" size={44} color={colors.muted} background={colors.track} />
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.detail, { color: colors.muted }]}>{detail}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: "center", paddingVertical: 28 },
  title: { fontSize: 16, fontWeight: "800", marginTop: 12 },
  detail: { fontSize: 13, lineHeight: 19, textAlign: "center", marginTop: 5, maxWidth: 250 },
});

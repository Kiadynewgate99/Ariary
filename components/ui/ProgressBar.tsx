import { StyleSheet, View } from "react-native";

import { useColors } from "@/hooks/use-colors";

// Barre de progression bornée à 0-100 %, couleur imposée par l'appelant selon le seuil.
export function ProgressBar({ progress, color, height = 7, label }: { progress: number; color?: string; height?: number; label?: string }) {
  const colors = useColors();
  const percent = Math.min(100, Math.max(0, progress * 100));
  return (
    <View
      style={[styles.track, { height, backgroundColor: colors.track }]}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}
    >
      <View style={[styles.fill, { width: `${percent}%`, height, backgroundColor: color ?? colors.primary }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { borderRadius: 10, overflow: "hidden", width: "100%" },
  fill: { borderRadius: 10 },
});

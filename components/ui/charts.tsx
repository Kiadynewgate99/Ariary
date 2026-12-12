import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Polyline } from "react-native-svg";

import { useColors } from "@/hooks/use-colors";

// Graphiques SVG faits maison : aucune dépendance chart, données toujours réelles.

export function CategoryDonut({
  data,
  size = 136,
  centerLabel = "Ce mois",
}: {
  data: { amount: number; color: string }[];
  size?: number;
  centerLabel?: string;
}) {
  const colors = useColors();
  const total = data.reduce((sum, item) => sum + item.amount, 0);
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <View
      style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
      accessibilityLabel={total === 0 ? "Aucune dépense sur la période" : `${centerLabel} : répartition par catégorie`}
    >
      <Svg width={size} height={size} viewBox="0 0 120 120" style={{ transform: [{ rotate: "-90deg" }] }}>
        <Circle cx="60" cy="60" r={radius} stroke={colors.track} strokeWidth="15" fill="none" />
        {total > 0 &&
          data.map((item, index) => {
            const length = (item.amount / total) * circumference;
            const dashOffset = -offset;
            offset += length;
            return (
              <Circle
                key={`${item.color}-${index}`}
                cx="60"
                cy="60"
                r={radius}
                stroke={item.color}
                strokeWidth="15"
                fill="none"
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={dashOffset}
              />
            );
          })}
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.centerLabel, { color: colors.muted }]}>{centerLabel}</Text>
      </View>
    </View>
  );
}

/** Convertit une série en points SVG normalisés dans un viewBox 100x40. */
function toPoints(values: number[]): string {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  return values
    .map((value, index) => {
      const x = values.length === 1 ? 50 : (index / (values.length - 1)) * 96 + 2;
      const y = 38 - ((value - min) / range) * 34;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export function Sparkline({ values, color = "#9DD1B5", width = 92, height = 38 }: { values: number[]; color?: string; width?: number; height?: number }) {
  if (values.length === 0) return null;
  return (
    <Svg width={width} height={height} viewBox="0 2 100 38" accessibilityElementsHidden>
      <Polyline points={toPoints(values)} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function LineChart({ values, color }: { values: number[]; color: string }) {
  const colors = useColors();
  if (values.length === 0) return null;
  const points = values.map((value, index) => {
    const max = Math.max(...values, 1);
    const x = values.length === 1 ? 160 : 8 + (index / (values.length - 1)) * 304;
    const y = 140 - (value / max) * 118;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const last = points[points.length - 1].split(",").map(Number);
  return (
    <Svg width="100%" height={150} viewBox="0 0 320 150" preserveAspectRatio="none" accessibilityElementsHidden>
      <Polyline points="8,140 312,140" fill="none" stroke={colors.track} strokeWidth="1" />
      <Polyline points={points.join(" ")} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={last[0]} cy={last[1]} r="6" fill="#FFFFFF" stroke={color} strokeWidth="3" />
    </Svg>
  );
}

/** Anneau de progression (budgets) : progression bornée, centre libre pour le pourcentage. */
export function ProgressRing({ progress, size = 72, strokeWidth = 7, color }: { progress: number; size?: number; strokeWidth?: number; color: string }) {
  const colors = useColors();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, progress));
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors.track} strokeWidth={strokeWidth} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${clamped * circumference} ${circumference}`}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { position: "absolute", alignItems: "center" },
  centerLabel: { fontSize: 11, fontWeight: "700" },
});

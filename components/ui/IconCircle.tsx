import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { StyleSheet, View } from "react-native";

import { useColors } from "@/hooks/use-colors";

// Pastille d'icône : couleur pleine sur fond teinté translucide.
export function IconCircle({
  icon,
  color,
  background,
  size = 42,
}: {
  icon: string;
  color?: string;
  background?: string;
  size?: number;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.base,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: background ?? colors.primarySoft },
      ]}
    >
      <MaterialIcons name={icon as never} size={size * 0.48} color={color ?? colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center" },
});

import { Colors, type ThemeColorPalette } from "@/constants/theme";
import { useColorScheme } from "./use-color-scheme";

/** Palette résolue du thème courant (clair/sombre) : source unique pour les styles. */
export function useColors(): ThemeColorPalette {
  return Colors[useColorScheme()];
}

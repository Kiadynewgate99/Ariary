import type { CategoryName } from "./types";

// Métadonnées de présentation des catégories (couleur + icône Material).
export const categoryMeta: Record<CategoryName, { color: string; icon: string }> = {
  Alimentation: { color: "#3A9B78", icon: "restaurant" },
  Transport: { color: "#D59F36", icon: "directions-bus" },
  Internet: { color: "#4A83B7", icon: "wifi" },
  Loisirs: { color: "#7664B2", icon: "sports-esports" },
  Autres: { color: "#9CABB1", icon: "more-horiz" },
};

export const categoryNames = Object.keys(categoryMeta) as CategoryName[];

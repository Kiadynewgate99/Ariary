import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View, type LayoutChangeEvent } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useColors } from "@/hooks/use-colors";

// Premier écran : les 3 photos défilent seules, avec boutons Suivant/Commencer et passage direct.
const slides = [
  {
    image: require("@/assets/images/onboarding/lac-anosy.jpg"),
    place: "Lac Anosy, Antananarivo",
    title: "Gérez vos finances",
    description: "Suivez votre solde, vos revenus et vos dépenses en Ariary, en un seul regard.",
  },
  {
    image: require("@/assets/images/onboarding/antananarivo-jacarandas.jpg"),
    place: "Analakely, Antananarivo",
    title: "Chaque Ariary compte",
    description: "Cash, banque, MVola et Orange Money réunis dans un carnet clair, local et respectueux de votre vie privée.",
  },
  {
    image: require("@/assets/images/onboarding/hautes-terres.jpg"),
    place: "Les Hautes Terres, Madagascar",
    title: "Atteignez vos objectifs",
    description: "Des budgets par catégorie et une épargne suivie, mois après mois, sans pression.",
  },
] as const;

const AUTO_ADVANCE_MS = 4500;

export default function WelcomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const listRef = useRef<FlatList<(typeof slides)[number]>>(null);
  const [index, setIndex] = useState(0);
  // Hauteur explicite des diapositives : sans elle, l'image retombe à 0 sur le web.
  const [listHeight, setListHeight] = useState(height);
  const onListLayout = (event: LayoutChangeEvent) => setListHeight(event.nativeEvent.layout.height);
  const isLast = index === slides.length - 1;

  const goTo = useCallback(
    (next: number) => {
      listRef.current?.scrollToOffset({ offset: next * width, animated: true });
      setIndex(next);
    },
    [width],
  );

  // Défilement automatique jusqu'à la dernière diapositive, puis arrêt sur le bouton Commencer.
  useEffect(() => {
    if (isLast) return;
    const timer = setTimeout(() => goTo(index + 1), AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [index, isLast, goTo]);

  const onNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    if (isLast) router.push("/login?mode=signup");
    else goTo(index + 1);
  };

  return (
    <View style={styles.root}>
      <View style={styles.listWrap} onLayout={onListLayout}>
      <FlatList
        ref={listRef}
        style={styles.list}
        data={[...slides]}
        keyExtractor={(slide) => slide.title}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => {
          const next = Math.round(event.nativeEvent.contentOffset.x / width);
          if (next !== index) setIndex(Math.min(Math.max(next, 0), slides.length - 1));
        }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width, height: listHeight }]}>
            <Image source={item.image} style={styles.image} contentFit="cover" accessibilityLabel={item.place} />
            <View style={styles.placeChip}>
              <Text style={styles.placeText}>{item.place}</Text>
            </View>
          </View>
        )}
      />
      </View>

      <Pressable
        onPress={() => router.push("/login")}
        accessibilityRole="button"
        accessibilityLabel="Passer l'introduction"
        hitSlop={8}
        style={styles.skipButton}
      >
        <Text style={styles.skipText}>Passer</Text>
      </Pressable>

      <SafeAreaView edges={["bottom", "left", "right"]} style={styles.panel}>
        <View style={styles.dots}>
          {slides.map((slide, dotIndex) => (
            <Pressable
              key={slide.title}
              onPress={() => goTo(dotIndex)}
              accessibilityRole="button"
              accessibilityLabel={`Aller à la diapositive ${dotIndex + 1} : ${slide.title}`}
              accessibilityState={{ selected: dotIndex === index }}
              hitSlop={8}
              style={styles.dotHit}
            >
              <View
                style={[
                  styles.dot,
                  {
                    width: dotIndex === index ? 26 : 8,
                    backgroundColor: dotIndex === index ? "#FFFFFF" : "rgba(255,255,255,0.45)",
                  },
                ]}
              />
            </Pressable>
          ))}
        </View>

        <Text style={styles.title}>{slides[index].title}</Text>
        <Text style={styles.description}>{slides[index].description}</Text>

        <Pressable onPress={onNext} accessibilityRole="button" accessibilityLabel={isLast ? "Commencer" : "Suivant"} style={[styles.primaryButton, { backgroundColor: colors.surface }]}>
          <Text style={[styles.primaryButtonText, { color: colors.primary }]}>{isLast ? "Commencer" : "Suivant"}</Text>
        </Pressable>

        <Pressable onPress={() => router.push("/login")} accessibilityRole="button" accessibilityLabel="Se connecter" style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>Se connecter</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0F5B43" },
  listWrap: { flex: 1 },
  list: { flex: 1 },
  slide: { flex: 1 },
  image: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  placeChip: {
    position: "absolute",
    top: 56,
    left: 16,
    backgroundColor: "rgba(6,24,16,0.55)",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  placeText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  skipButton: {
    position: "absolute",
    top: 56,
    right: 16,
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(6,24,16,0.55)",
    borderRadius: 999,
    paddingHorizontal: 14,
  },
  skipText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  panel: { backgroundColor: "rgba(6,24,16,0.72)", paddingHorizontal: 24, paddingTop: 8, paddingBottom: 12 },
  dots: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 4, marginBottom: 14 },
  dotHit: { minHeight: 44, minWidth: 32, alignItems: "center", justifyContent: "center" },
  dot: { height: 8, borderRadius: 4 },
  title: { color: "#FFFFFF", fontSize: 30, fontWeight: "900", letterSpacing: -0.5, textAlign: "center" },
  description: { color: "rgba(255,255,255,0.88)", fontSize: 14, lineHeight: 21, textAlign: "center", marginTop: 10, paddingHorizontal: 8 },
  primaryButton: { height: 54, borderRadius: 16, alignItems: "center", justifyContent: "center", marginTop: 22 },
  primaryButtonText: { fontSize: 16, fontWeight: "900" },
  secondaryButton: { height: 48, alignItems: "center", justifyContent: "center" },
  secondaryText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800", textDecorationLine: "underline" },
});

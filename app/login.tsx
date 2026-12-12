import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useColors } from "@/hooks/use-colors";
import { useSession } from "@/lib/session-store";

// Connexion/inscription locale (prototype) : validation réelle, session persistée si « se souvenir ».
export default function LoginScreen() {
  const colors = useColors();
  const router = useRouter();
  const { signIn } = useSession();
  const params = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<"login" | "signup">(params.mode === "signup" ? "signup" : "login");

  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");

  const isValidIdentifier = (value: string) => {
    const trimmed = value.trim();
    if (trimmed.includes("@")) return /^\S+@\S+\.\S+$/.test(trimmed);
    return /^\+?\d[\d\s]{7,}$/.test(trimmed); // numéro de téléphone
  };

  const submit = () => {
    setHint("");
    if (mode === "signup" && name.trim().length < 2) return setError("Indiquez votre nom pour créer le compte.");
    if (!isValidIdentifier(identifier)) return setError("Entrez un e-mail valide ou un numéro de téléphone.");
    if (password.length < 6) return setError("Le mot de passe doit contenir au moins 6 caractères.");
    signIn({
      identifier,
      displayName: mode === "signup" ? name : undefined,
      rememberMe,
    });
    router.replace("/");
  };

  const inputStyle = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    color: colors.text,
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="account-balance-wallet" size={28} color="#FFFFFF" />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            {mode === "signup" ? "Créer un compte" : "Bon retour !"}
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            {mode === "signup" ? "Commencez à suivre vos finances en Ariary." : "Connectez-vous pour continuer."}
          </Text>

          {mode === "signup" ? (
            <>
              <Text style={[styles.label, { color: colors.text }]}>Nom</Text>
              <TextInput
                value={name}
                onChangeText={(value) => { setName(value); setError(""); }}
                placeholder="Votre nom"
                placeholderTextColor={colors.muted}
                accessibilityLabel="Nom"
                autoCapitalize="words"
                style={[styles.input, inputStyle]}
              />
            </>
          ) : null}

          <Text style={[styles.label, { color: colors.text }]}>E-mail ou numéro de téléphone</Text>
          <TextInput
            value={identifier}
            onChangeText={(value) => { setIdentifier(value); setError(""); }}
            placeholder="vous@exemple.com"
            placeholderTextColor={colors.muted}
            accessibilityLabel="E-mail ou numéro de téléphone"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            style={[styles.input, inputStyle]}
          />

          <Text style={[styles.label, { color: colors.text }]}>Mot de passe</Text>
          <View style={[styles.passwordBox, inputStyle]}>
            <TextInput
              value={password}
              onChangeText={(value) => { setPassword(value); setError(""); }}
              placeholder="Mot de passe"
              placeholderTextColor={colors.muted}
              accessibilityLabel="Mot de passe"
              secureTextEntry={!showPassword}
              style={[styles.passwordInput, { color: colors.text }]}
            />
            <Pressable
              onPress={() => setShowPassword((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              hitSlop={8}
              style={styles.eyeButton}
            >
              <MaterialIcons name={showPassword ? "visibility-off" : "visibility"} size={22} color={colors.muted} />
            </Pressable>
          </View>

          {mode === "login" ? (
            <View style={styles.optionsRow}>
              <Pressable
                onPress={() => setRememberMe((v) => !v)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: rememberMe }}
                accessibilityLabel="Se souvenir de moi"
                style={styles.rememberRow}
              >
                <View style={[styles.checkbox, { borderColor: rememberMe ? colors.primary : colors.border, backgroundColor: rememberMe ? colors.primary : colors.surface }]}>
                  {rememberMe ? <MaterialIcons name="check" size={14} color="#FFFFFF" /> : null}
                </View>
                <Text style={[styles.optionText, { color: colors.text }]}>Se souvenir de moi</Text>
              </Pressable>
              <Pressable
                onPress={() => setHint("Version locale : recréez un compte pour définir un nouveau mot de passe. La réinitialisation par e-mail arrivera avec le serveur.")}
                accessibilityRole="button"
                accessibilityLabel="Mot de passe oublié"
              >
                <Text style={[styles.forgotText, { color: colors.primary }]}>Mot de passe oublié ?</Text>
              </Pressable>
            </View>
          ) : null}

          {error ? <Text accessibilityRole="alert" style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
          {hint ? <Text style={[styles.hint, { color: colors.muted }]}>{hint}</Text> : null}

          <Pressable onPress={submit} accessibilityRole="button" style={[styles.submit, { backgroundColor: colors.primary }]}>
            <Text style={styles.submitText}>{mode === "signup" ? "Créer mon compte" : "Se connecter"}</Text>
          </Pressable>

          <View style={styles.switchRow}>
            <Text style={[styles.switchCopy, { color: colors.muted }]}>
              {mode === "signup" ? "Déjà un compte ?" : "Pas encore de compte ?"}
            </Text>
            <Pressable
              onPress={() => { setMode(mode === "signup" ? "login" : "signup"); setError(""); }}
              accessibilityRole="button"
              accessibilityLabel={mode === "signup" ? "Se connecter" : "Créer un compte"}
            >
              <Text style={[styles.switchAction, { color: colors.primary }]}>
                {mode === "signup" ? "Connexion" : "Inscription"}
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.localNote, { color: colors.muted }]}>
            Démonstration locale : aucune donnée n'est envoyée à un serveur pour le moment.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 24, paddingTop: 32 },
  logo: { width: 56, height: 56, borderRadius: 18, alignItems: "center", justifyContent: "center", marginBottom: 20 },
  title: { fontSize: 30, fontWeight: "900", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 8, marginBottom: 24 },
  label: { fontSize: 13, fontWeight: "800", marginTop: 16, marginBottom: 8 },
  input: { height: 52, borderWidth: 1, borderRadius: 15, paddingHorizontal: 14, fontSize: 14 },
  passwordBox: { height: 52, borderWidth: 1, borderRadius: 15, flexDirection: "row", alignItems: "center", paddingRight: 6 },
  passwordInput: { flex: 1, height: "100%", paddingHorizontal: 14, fontSize: 14 },
  eyeButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  optionsRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 14 },
  rememberRow: { flexDirection: "row", alignItems: "center", gap: 9, minHeight: 44 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  optionText: { fontSize: 13, fontWeight: "700" },
  forgotText: { fontSize: 13, fontWeight: "800" },
  error: { fontSize: 13, fontWeight: "700", marginTop: 14 },
  hint: { fontSize: 12, lineHeight: 17, marginTop: 14 },
  submit: { height: 54, borderRadius: 16, alignItems: "center", justifyContent: "center", marginTop: 24 },
  submitText: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" },
  switchRow: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 20 },
  switchCopy: { fontSize: 14 },
  switchAction: { fontSize: 14, fontWeight: "900" },
  localNote: { fontSize: 11, textAlign: "center", marginTop: 24, lineHeight: 16 },
});

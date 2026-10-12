import { StyleSheet, Text, View } from "react-native";

export default function ProfileScreen() {
  return (
    <View style={styles.root}>
      <Text style={ fontWeight: "800" }>ProfileScreen — bientôt</Text>
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, alignItems: "center", justifyContent: "center" } });

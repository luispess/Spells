import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Spells</Text>
      <Text style={styles.subtitle}>Oraculos, rede social e grimorio privado no seu pseudonimo.</Text>
      <TouchableOpacity style={styles.button} onPress={() => {}}>
        <Text style={styles.buttonText}>Oraculo Diario</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={() => {}}>
        <Text style={styles.buttonText}>Grimorio</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#0b0b10", alignItems: "center", justifyContent: "center" },
  title: { fontSize: 32, fontWeight: "bold", color: "#f5f5f5", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#a1a1aa", textAlign: "center", marginBottom: 24 },
  button: { backgroundColor: "#4f46e5", paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8, marginBottom: 12, width: "100%" },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16, textAlign: "center" },
});

import { View, Text, StyleSheet } from "react-native";

export default function GrimorioScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Grimorio Privado</Text>
      <Text style={styles.subtitle}>
        Diario pessoal estritamente privado. Trabalho local offline e gravacao de audio via expo-audio.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#0b0b10" },
  title: { fontSize: 24, fontWeight: "bold", color: "#f5f5f5" },
  subtitle: { fontSize: 16, color: "#a1a1aa", marginTop: 8 },
});

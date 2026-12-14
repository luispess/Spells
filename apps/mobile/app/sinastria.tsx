import { View, Text, StyleSheet } from "react-native";

export default function SinastriaScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sinastria</Text>
      <Text style={styles.subtitle}>Comparacao social de mapas (sinastria) entre perfis.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#0b0b10" },
  title: { fontSize: 24, fontWeight: "bold", color: "#f5f5f5" },
  subtitle: { fontSize: 16, color: "#a1a1aa", marginTop: 8 },
});

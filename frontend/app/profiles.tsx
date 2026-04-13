import { View, Text, StyleSheet, Pressable, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { auth } from "../firebaseConfig";

export default function ProfilesScreen() {
  const router = useRouter();
  const [allergies, setAllergies] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [removeText, setRemoveText] = useState("");

  const email = auth.currentUser?.email || "No email found";

  useEffect(() => {
    async function fetchAllergies() {
      try {
        const user = auth.currentUser;

        if (!user) {
          setLoading(false);
          return;
        }

        const response = await fetch(`http://localhost:3000/users/${user.uid}/allergies`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to fetch allergies");
        }

        setAllergies(data.allergies || []);
      } catch (error) {
        console.log("Error fetching allergies:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchAllergies();
  }, []);

  async function handleRemoveAllergy() {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const trimmed = removeText.trim();
      if (!trimmed) return;

      const response = await fetch(`http://localhost:3000/users/${user.uid}/allergies`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ allergy: trimmed }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to remove allergy");
      }

      setAllergies(data.allergies || []);
      setRemoveText("");
    } catch (error) {
      console.log("Error removing allergy:", error);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Email</Text>
        <Text style={styles.item}>{email}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Allergies</Text>

        {loading ? (
          <Text style={styles.empty}>Loading...</Text>
        ) : allergies.length === 0 ? (
          <Text style={styles.empty}>No allergies wooooo!!!</Text>
        ) : (
          allergies.map((item, index) => (
            <Text key={index} style={styles.item}>
              {item}
            </Text>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Remove Allergy</Text>
        <TextInput
          style={[styles.input, { color: "#fff" }]}
          placeholder="Type an allergy to remove"
          placeholderTextColor="#bbb"
          value={removeText}
          onChangeText={setRemoveText}
        />
        <Pressable style={styles.button} onPress={handleRemoveAllergy}>
          <Text style={styles.buttonText}>Remove an Allergy</Text>
        </Pressable>
      </View>

      <View style={styles.row}>
        <Pressable style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Back</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#25292e", gap: 15, padding: 16 },
  title: { color: "#fff", fontSize: 22 },
  section: { borderWidth: 1, borderColor: "#fff", borderRadius: 12, padding: 12, gap: 8 },
  sectionTitle: { color: "#fff", fontSize: 16 },
  empty: { color: "#bbb" },
  item: { color: "#fff", fontSize: 16 },
  input: { borderWidth: 1, borderColor: "#fff", borderRadius: 10, padding: 10 },
  row: { flexDirection: "row", gap: 12, flexWrap: "wrap" },
  button: { paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1, borderColor: "#fff", borderRadius: 10 },
  buttonText: { color: "#fff" },
});

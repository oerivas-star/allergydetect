import { View, Text, StyleSheet, Pressable, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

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

        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userData = userSnap.data();
          setAllergies(userData.allergies || []);
        }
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

      const trimmed = removeText.trim().toLowerCase();
      if (!trimmed) return;

      const updatedAllergies = allergies.filter(
        (item) => item.toLowerCase() !== trimmed
      );

      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, { allergies: updatedAllergies });

      setAllergies(updatedAllergies);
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
  row: { flexDirection: "row", gap: 12, flexWrap: "wrap" },
  button: { paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1, borderColor: "#fff", borderRadius: 10 },
  buttonText: { color: "#fff" },
});

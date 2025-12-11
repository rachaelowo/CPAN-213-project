import React, { useState, useEffect, useRef } from "react";
import {
  View, Text, TextInput, StyleSheet,
  TouchableOpacity, FlatList, Alert, Image, Animated
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";

export default function ProfileScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [photo, setPhoto] = useState(null);

  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  const [emergencyContacts, setEmergencyContacts] = useState([]);

  // ---------- ANIMATIONS ----------
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const saveAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef([]).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true
    }).start();

    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const storedProfile = await AsyncStorage.getItem("USER_PROFILE");
      const storedContacts = await AsyncStorage.getItem("EMERGENCY_CONTACTS");

      if (storedProfile) {
        const user = JSON.parse(storedProfile);
        setName(user.name || "");
        setEmail(user.email || "");
        setPhone(user.phone || "");
        setPhoto(user.avatar || null);
      }

      if (storedContacts) {
        const list = JSON.parse(storedContacts);
        setEmergencyContacts(list);

        slideAnim.length = list.length;
        for (let i = 0; i < list.length; i++) {
          slideAnim[i] = new Animated.Value(25);
        }

        Animated.stagger(
          120,
          slideAnim.map((anim) =>
            Animated.timing(anim, {
              toValue: 0,
              duration: 350,
              useNativeDriver: true
            })
          )
        ).start();
      }

    } catch (error) {
      console.log("LOAD ERROR:", error);
    }
  };

  // PICK IMAGE
  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      alert("Permission is required to upload a picture.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1,1],
      quality: 0.8
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setPhoto(uri);
    }
  };

  const saveProfile = async () => {
    try {
      const profile = {
        name,
        email,
        phone,
        avatar: photo
      };

      await AsyncStorage.setItem("USER_PROFILE", JSON.stringify(profile));
      await AsyncStorage.setItem("EMERGENCY_CONTACTS", JSON.stringify(emergencyContacts));

      Animated.sequence([
        Animated.timing(saveAnim, { toValue: 1.2, duration: 150, useNativeDriver: true }),
        Animated.timing(saveAnim, { toValue: 1, duration: 150, useNativeDriver: true })
      ]).start();

      Alert.alert("Saved!", "Your profile has been updated.");
      navigation.navigate("Home"); // optional: go back to Home
    } catch (error) {
      console.log("SAVE ERROR:", error);
    }
  };

  const addContact = () => {
    if (!contactName || !contactPhone) return;

    const newContact = {
      id: Date.now(),
      name: contactName,
      phone: contactPhone
    };

    const updated = [...emergencyContacts, newContact];
    setEmergencyContacts(updated);
    AsyncStorage.setItem("EMERGENCY_CONTACTS", JSON.stringify(updated));

    slideAnim.push(new Animated.Value(25));
    Animated.timing(slideAnim[slideAnim.length - 1], {
      toValue: 0,
      duration: 350,
      useNativeDriver: true
    }).start();

    setContactName("");
    setContactPhone("");
  };

  const deleteContact = (id) => {
    const updated = emergencyContacts.filter(item => item.id !== id);
    setEmergencyContacts(updated);
    AsyncStorage.setItem("EMERGENCY_CONTACTS", JSON.stringify(updated));
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>

      <Text style={styles.title}>Your Profile</Text>

      {/* PROFILE PICTURE */}
      <View style={{ alignItems: "center", marginBottom: 20 }}>
        <Image
          source={
            photo
              ? { uri: photo }
              : require("../assets/profile-avatar.png")
          }
          style={styles.avatar}
        />

        <TouchableOpacity style={styles.photoBtn} onPress={pickImage}>
          <Text style={styles.photoText}>Change Profile Photo</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} />

      <Text style={styles.label}>Email</Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail} />

      <Text style={styles.label}>Phone</Text>
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} />

      <Text style={styles.sectionTitle}>Emergency Contacts</Text>

      <TextInput
        placeholder="Contact Name"
        style={styles.input}
        value={contactName}
        onChangeText={setContactName}
      />

      <TextInput
        placeholder="Contact Phone"
        style={styles.input}
        value={contactPhone}
        onChangeText={setContactPhone}
      />

      <TouchableOpacity style={styles.addBtn} onPress={addContact}>
        <Text style={styles.addText}>Add Contact</Text>
      </TouchableOpacity>

      <FlatList
        data={emergencyContacts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item, index }) => (
          <Animated.View style={{ transform: [{ translateY: slideAnim[index] }] }}>
            <View style={styles.contactCard}>
              <Text style={styles.contactText}>
                {item.name} — {item.phone}
              </Text>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => deleteContact(item.id)}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}
      />

      <Animated.View style={{ transform: [{ scale: saveAnim }] }}>
        <TouchableOpacity style={styles.saveBtn} onPress={saveProfile}>
          <Text style={styles.saveText}>Save Profile</Text>
        </TouchableOpacity>
      </Animated.View>

    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#e4c7e0" },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 15, marginTop: 50 },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#77429e",
  },

  photoBtn: {
    backgroundColor: "#341b5d",
    padding: 8,
    borderRadius: 8,
    marginTop: 10
  },
  photoText: {
    color: "#fff",
    fontSize: 14,
  },

  label: { marginTop: 10, fontWeight: "bold" },
  input: {
    backgroundColor: "#f1f1f1",
    padding: 12,
    borderRadius: 10,
    marginTop: 5
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20
  },
  addBtn: {
    backgroundColor: "#341b5d",
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  addText: { color: "#fff", textAlign: "center" },
  contactCard: {
    backgroundColor: "#f1faee",
    padding: 10,
    marginTop: 15,
    borderRadius: 6,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  contactText: { fontSize: 16 },
  deleteBtn: { backgroundColor: "#e63946", padding: 5, borderRadius: 5 },
  deleteText: { color: "#fff" },
  saveBtn: {
    backgroundColor: "#e63946",
    padding: 15,
    borderRadius: 12,
    marginTop: 30
  },
  saveText: { color: "#fff", fontSize: 18, textAlign: "center" }
});

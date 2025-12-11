// screens/SosScreen.js
import React, { useRef, useState, useEffect } from "react";
import { 
  View, Text, TouchableOpacity, StyleSheet, Alert, Animated 
} from "react-native";
import * as SMS from "expo-sms";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import * as Progress from "react-native-progress";

export default function SosScreen({ navigation }) {
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState(0);
  const [emergencyContacts, setEmergencyContacts] = useState([]);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Load emergency contacts
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem("EMERGENCY_CONTACTS");
        if (stored) {
          const contacts = JSON.parse(stored);
          const phoneNumbers = contacts.map(c => c.phone);
          setEmergencyContacts(phoneNumbers);
        }
      } catch (err) {
        console.log("Error loading contacts:", err);
      }
    })();
  }, []);

  // Pulse animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true })
      ])
    ).start();
  }, []);

  const handleSOS = () => {
    if (emergencyContacts.length === 0) {
      Alert.alert("No Emergency Contact", "Please add contacts in your profile.");
      return;
    }

    Alert.alert(
      "Send SOS?",
      `This will notify:\n${emergencyContacts.join("\n")}`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Send", onPress: sendSOS }
      ]
    );
  };

  const sendSOS = async () => {
    setSending(true);
    setProgress(0);

    // Progress simulation
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 1) {
          clearInterval(interval);
          return 1;
        }
        return prev + 0.1;
      });
    }, 150);

    // Request location
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Error", "Location permission denied.");
      setSending(false);
      return;
    }

    const loc = await Location.getCurrentPositionAsync({});
    const msg = `
🚨 SOS ALERT 🚨
I need help immediately!
My location:
https://maps.google.com/?q=${loc.coords.latitude},${loc.coords.longitude}
    `;

    try {
      const canSend = await SMS.isAvailableAsync();
      if (!canSend) {
        Alert.alert("Error", "SMS is not available on this device.");
        setSending(false);
        return;
      }

      const sms = await SMS.sendSMSAsync(emergencyContacts, msg);

      if (sms.result === "sent") {
        Alert.alert("SOS Sent!", "Your emergency contacts were notified.");
      } else {
        Alert.alert("Failed", "SOS message was not sent.");
      }
    } catch (err) {
      Alert.alert("Error", "Something went wrong.");
    }

    setSending(false);
  };

  return (
    <View style={styles.container}>

      {/* 🔙 BACK BUTTON (YOUR STYLE) */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.navigate("Home")}
      >
        <Ionicons name="arrow-back" size={28} color="white" />
      </TouchableOpacity>

      <Text style={styles.title}>SOS Alert</Text>

      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <TouchableOpacity 
          style={[styles.sosBtn, sending && { backgroundColor: "#999" }]}
          onPress={handleSOS}
          disabled={sending}
        >
          <Text style={styles.sosText}>
            {sending ? "SENDING..." : "SEND SOS"}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <Text style={styles.info}>Contacts loaded: {emergencyContacts.length}</Text>

      {/* 📌 PROGRESS BAR ADDED */}
      {sending && (
        <View style={{ marginTop: 20 }}>
          <Progress.Bar 
            progress={progress}
            width={220}
            height={12}
            color="#e63946"
          />
        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#e4c7e0",
  },

  backButton: {
    backgroundColor: "#333",
    padding: 10,
    borderRadius: 50,
    marginTop: 45,
    marginRight: "80%",
  },

  title: {
    fontSize: 34,
    fontWeight: "bold",
    marginBottom: 40,
    marginTop: 20
  },

  sosBtn: {
    width: 200,
    height: 200,
    backgroundColor: "#e63946",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 100,
  },

  sosText: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "bold",
  },

  info: {
    marginTop: 20,
    fontSize: 16,
    color: "#555",
  }
});

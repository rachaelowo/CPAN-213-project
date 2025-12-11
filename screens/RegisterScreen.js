import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
    if (!name || !email || !password) {
      alert("Please fill all fields");
      return;
    }

    const user = { name, email, phone, password };

    // 🔥 STORE USER WITH SAME KEY PROFILE USES
    await AsyncStorage.setItem("USER_DATA", JSON.stringify(user));

    alert("Registration successful!");
    navigation.replace("Login");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>

      <TextInput 
        style={styles.input}
        placeholder="Full Name"
        placeholderTextColor='#000'
        value={name}
        onChangeText={setName}
      />

      <TextInput 
        style={styles.input}
        placeholder="Email"
        placeholderTextColor='#000'
        value={email}
        onChangeText={setEmail}
      />

      <TextInput 
        style={styles.input}
        placeholder="Phone Number"
        placeholderTextColor='#000'
        value={phone}
        onChangeText={setPhone}
      />

      <TextInput 
        style={styles.input}
        placeholder="Password"
        placeholderTextColor='#000'
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.btn} onPress={handleRegister}>
        <Text style={styles.btnText}>Register</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={styles.link}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 30 },
  title: { fontSize: 32, fontWeight: "bold", marginBottom: 30, textAlign: "center" },
  input: { padding: 15, backgroundColor: "#eee", borderRadius: 10, marginVertical: 10, color: '#000'},
  btn: { backgroundColor: "#341b5d", padding: 15, marginTop: 15, borderRadius: 10 },
  btnText: { color: "#fff", fontSize: 18, textAlign: "center" },
  link: { textAlign: "center", color: "#457b9d", marginTop: 20 }
});

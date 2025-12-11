import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("USER_DATA");

      if (!storedUser) {
        alert("No account found. Please register first.");
        return;
      }

      const user = JSON.parse(storedUser);

      if (user.email === email.trim() && user.password === password) {
        await AsyncStorage.setItem("loggedIn", "true");
        navigation.replace("Home");
      } else {
        alert("Incorrect email or password");
      }
    } catch (error) {
      console.error(error);
      alert("Login failed. Try again.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <TextInput 
        style={styles.input}
        placeholder="Email"
        placeholderTextColor='#000'
        value={email}
        onChangeText={setEmail}
      />

      <TextInput 
        style={styles.input}
        placeholder="Password"
        placeholderTextColor='#000'
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.btn} onPress={handleLogin}>
        <Text style={styles.btnText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Register")}>
        <Text style={styles.link}>Create an account</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 30 },
  title: { fontSize: 32, fontWeight: "bold", marginBottom: 30, textAlign: "center" },
  input: { padding: 15, backgroundColor: "#eee", borderRadius: 10, marginVertical: 10, color: '#000' },
  btn: { backgroundColor: "#341b5d", padding: 15, marginTop: 15, borderRadius: 10 },
  btnText: { color: "#fff", fontSize: 18, textAlign: "center" },
  link: { textAlign: "center", color: "#457b9d", marginTop: 20 }
});

import React, { useEffect, useState } from "react";
import { 
  View, Text, TouchableOpacity, StyleSheet, Image 
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function HomeScreen({ navigation }) {
  const [user, setUser] = useState(null);

  // Load saved user info
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', async () => {
      const saved = await AsyncStorage.getItem("USER_PROFILE");
      if (saved) setUser(JSON.parse(saved));
    });

    return unsubscribe;
  }, [navigation]);

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        
        {/* Avatar */}
        <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
          <Image 
            source={
              user?.avatar
                ? { uri: user.avatar }
                : require("../assets/profile-avatar.png")
            }
            style={styles.avatar} 
          />
        </TouchableOpacity>

        <View>
          <Text style={styles.welcome}>Welcome back,</Text>
          <Text style={styles.username}>
            {user?.name ? user.name : "User"}
          </Text>
        </View>

      </View>

      {/* Buttons */}
      <TouchableOpacity 
        style={styles.btn} 
        onPress={() => navigation.navigate("SOS")}
      >
        <Text style={styles.btnText}>SOS</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.btn} 
        onPress={() => navigation.navigate("Map")}
      >
        <Text style={styles.btnText}>Map</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.btn} 
        onPress={() => navigation.navigate("Tips")}
      >
        <Text style={styles.btnText}>Safety Tips</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#e4c7e0", 
    paddingTop: 50, 
    alignItems: "center" 
  },

  header: {
    width: "90%",
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 200,
  },

  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 15,
  },

  welcome: { fontSize: 16, color: "#555" },
  username: { fontSize: 20, fontWeight: "bold" },

  btn: {
    width: "70%",
    backgroundColor: "#77429e",
    padding: 18,
    borderRadius: 12,
    marginVertical: 10,
  },

  btnText: { 
    color: "#fff", 
    fontSize: 18, 
    textAlign: "center" 
  },
});

import React, { useEffect, useState, useRef } from "react";
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  ActivityIndicator, 
  TouchableOpacity,
  Linking,
  Animated
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Progress from "react-native-progress";

export default function SafetyTipsScreen({ navigation }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  // ANIMATIONS
  const fadeAnim = useRef(new Animated.Value(0)).current;       // screen fade-in
  const slideAnim = useRef([]).current;                         // item animations
  
  const safetyTips = [
    "Always share your location with trusted people.",
    "Avoid walking alone at night in unfamiliar areas.",
    "Keep your phone charged at all times.",
    "Trust your instincts — leave any situation that feels unsafe.",
    "Let someone know when you're meeting someone new.",
  ];

  useEffect(() => {
    // START SCREEN FADE-IN
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // PROGRESS BAR SIMULATION
    let interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 1) {
          clearInterval(interval);
          return 1;
        }
        return prev + 0.1;
      });
    }, 150);

    const url =
      "https://newsdata.io/api/1/latest?apikey=pub_7c887401a50247e4b3cabc745cd1e923&qInTitle=women&country=ca,us&language=en&category=crime,domestic,other";

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        const items = data.results || [];
        setNews(items);

        // PREPARE animation array
        slideAnim.length = items.length;
        for (let i = 0; i < items.length; i++) {
          slideAnim[i] = new Animated.Value(30); // start 30px below
        }

        // STAGGERED ANIMATION
        Animated.stagger(120,
          slideAnim.map((anim) =>
            Animated.timing(anim, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            })
          )
        ).start();

        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching news:", err);
        setLoading(false);
      });

    return () => clearInterval(interval);
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>

      {/* BACK BUTTON */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.navigate("Home")}
      >
        <Ionicons name="arrow-back" size={28} color="white" />
      </TouchableOpacity>

      <Text style={styles.title}>Safety Tips</Text>

      {/* Safety Tips */}
      <View style={styles.tipsCard}>
        {safetyTips.map((tip, index) => (
          <Text key={index} style={styles.tipText}>• {tip}</Text>
        ))}
      </View>

      <Text style={styles.newsHeader}>Safety News</Text>

      {loading && (
        <View style={{ alignItems: "center", marginTop: 10 }}>
          <Progress.Bar
            progress={progress}
            width={250}
            height={12}
            color="#77429e"
          />
        </View>
      )}

      {loading ? (
        <ActivityIndicator size="large" color="#77429e" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={news}
          showsVerticalScrollIndicator={false}
          keyExtractor={(item, index) => item.link || index.toString()}
          renderItem={({ item, index }) => (
            <Animated.View
              style={{
                transform: [{ translateY: slideAnim[index] }],
              }}
            >
              <TouchableOpacity
                style={styles.newsCard}
                onPress={() => Linking.openURL(item.link)}
              >
                <Text style={styles.newsTitle}>{item.title}</Text>
                <Text style={styles.source}>{item.source_id}</Text>
                <Text style={styles.date}>{item.pubDate}</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: "#e4c7e0" 
  },

  backButton: {
    backgroundColor: "#333",
    padding: 10,
    borderRadius: 50,
    marginTop: 45,
    marginBottom: 10,
    marginRight: "80%",
  },

  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#1d3557"
  },

  tipsCard: {
    backgroundColor: "#d695c9",
    padding: 18,
    borderRadius: 12,
    borderLeftWidth: 6,
    borderLeftColor: "#77429e",
    marginBottom: 25,
    elevation: 3,
  },

  tipText: {
    fontSize: 17,
    color: "#1d3557",
    marginBottom: 6,
  },

  newsHeader: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#1d3557",
  },

  newsCard: {
    backgroundColor: "#d695c9",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 6,
    borderLeftColor: "#77429e",
    elevation: 3,
  },

  newsTitle: { fontSize: 16, fontWeight: "700", color: "#1d3557" },
  source: { fontSize: 12, color: "#1d3557" },
  date: { fontSize: 11, marginTop: 3, color: "#333" },
});

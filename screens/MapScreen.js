import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, StyleSheet, TouchableOpacity } from "react-native";
import * as Location from "expo-location";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

export default function MapScreen() {
  const [location, setLocation] = useState(null);
  const [mapHtml, setMapHtml] = useState(null);
  const navigation = useNavigation();

  // 1️⃣ GET USER LOCATION
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      let loc = await Location.getCurrentPositionAsync({});
      const coords = loc.coords;
      setLocation(coords);

      fetchNearbyPlaces(coords.latitude, coords.longitude);
    })();
  }, []);

  // 2️⃣ FETCH NEARBY HOSPITALS + POLICE STATIONS (500m radius)
  const fetchNearbyPlaces = async (lat, lon) => {
    const query = `
      [out:json];
      (
        node["amenity"="police"](around:600, ${lat}, ${lon});
        node["amenity"="hospital"](around:600, ${lat}, ${lon});
      );
      out;
    `;

    try {
      const response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: query,
      });

      const data = await response.json();

      buildMapHtml(lat, lon, data.elements);
    } catch (error) {
      console.log("Overpass API Error:", error);
      buildMapHtml(lat, lon, []); // fallback to user-only map
    }
  };

  // 3️⃣ BUILD HTML MAP (USER MARKER + POLICE + HOSPITALS)
  const buildMapHtml = (lat, lon, places) => {
    let markers = `
      L.marker([${lat}, ${lon}], {icon: userIcon}).addTo(map)
        .bindPopup("You are here");
    `;

    places.forEach((p) => {
      const type = p.tags?.amenity;
      const name = p.tags?.name || "Unknown Location";

      markers += `
        L.marker([${p.lat}, ${p.lon}], {icon: ${type === "police" ? "policeIcon" : "hospitalIcon"}})
          .addTo(map)
          .bindPopup("${name} (${type})");
      `;
    });

    const html = `
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          #map { width: 100%; height: 100%; }
        </style>
      </head>
      <body>
        <div id="map"></div>

        <script>
          var map = L.map('map').setView([${lat}, ${lon}], 16);

          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19
          }).addTo(map);

          // custom icons
          var userIcon = L.icon({
            iconUrl: 'https://cdn-icons-png.flaticon.com/512/61/61168.png',
            iconSize: [35, 35]
          });

          var policeIcon = L.icon({
            iconUrl: 'https://cdn-icons-png.flaticon.com/512/68/68653.png',
            iconSize: [35, 35]
          });

          var hospitalIcon = L.icon({
            iconUrl: 'https://cdn-icons-png.flaticon.com/512/1483/1483336.png',
            iconSize: [35, 35]
          });

          ${markers}
        </script>
      </body>
      </html>
    `;

    setMapHtml(html);
  };

  // LOADING SCREEN
  if (!mapHtml) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#1d3557" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate("Home")}>
        <Ionicons name="arrow-back" size={28} color="white" />
      </TouchableOpacity>

      <WebView
        originWhitelist={["*"]}
        source={{ html: mapHtml }}
        style={{ flex: 1 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  backButton: {
    position: "absolute",
    top: 40,
    left: 15,
    zIndex: 999,
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 8,
    borderRadius: 30,
  },
});

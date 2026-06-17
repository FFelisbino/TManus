import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { initializeDatabase } from "../src/database/db";
import { Colors } from "../src/styles/shared";

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const initialize = async () => {
      try {
        await initializeDatabase();
        router.replace("/login");
      } catch (error) {
        console.error("Initialization error:", error);
        router.replace("/login");
      }
    };

    initialize();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: Colors.white,
      }}
    >
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );
}

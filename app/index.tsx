import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { initializeDatabase } from '../src/database/db';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const initialize = async () => {
      try {
        await initializeDatabase();
        // Redirect to login
        router.replace('/login');
      } catch (error) {
        console.error('Initialization error:', error);
        router.replace('/login');
      }
    };

    initialize();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
      <ActivityIndicator size="large" color="#E1306C" />
    </View>
  );
}

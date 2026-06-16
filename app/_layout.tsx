import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="home" />
      <Stack.Screen name="profiles" />
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="comments" />
      <Stack.Screen name="delays" />
      <Stack.Screen name="posting" />
    </Stack>
  );
}

// FILE: app/_layout.js
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DriverAuthProvider } from '../src/context/DriverAuthContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <DriverAuthProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="unauthorized" />
          <Stack.Screen name="(protected)" />
        </Stack>
      </DriverAuthProvider>
    </SafeAreaProvider>
  );
}
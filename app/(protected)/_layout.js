// FILE: app/(protected)/_layout.js
import { Stack, router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useDriverAuth } from '../../src/hooks/useDriverAuth';

export default function ProtectedLayout() {
  const { driverCar, loading } = useDriverAuth();

  useEffect(() => {
    if (!loading && !driverCar?.id) {
      router.replace('/login');
    }
  }, [driverCar, loading]);

  if (loading || !driverCar?.id) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
});
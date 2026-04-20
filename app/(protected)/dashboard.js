// FILE: app/(protected)/dashboard.js
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useDriverAuth } from '../../src/hooks/useDriverAuth';
import { subscribeToCar } from '../../src/services/carService';
import { formatCurrency } from '../../src/utils/currency';

function getBalanceStyle(value) {
  return value < 0 ? styles.negativeBalance : styles.positiveBalance;
}

export default function DashboardScreen() {
  const { driverCar, clearDriverSession, setDriverSession } = useDriverAuth();
  const [currentCar, setCurrentCar] = useState(driverCar);

  useEffect(() => {
    if (!driverCar?.id) {
      return;
    }

    const unsubscribe = subscribeToCar(
      driverCar.id,
      (car) => {
        if (car) {
          setCurrentCar(car);
          setDriverSession(car);
        }
      },
      () => {}
    );

    return unsubscribe;
  }, [driverCar?.id, setDriverSession]);

  const handleLogout = () => {
    clearDriverSession();
    router.replace('/login');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Panel Chofer</Text>

      <View style={styles.card}>
        <Text style={styles.item}>Placas: {currentCar?.plates}</Text>
        <Text style={styles.item}>Dueño: {currentCar?.ownerName}</Text>
        <Text style={styles.item}>Chofer: {currentCar?.driverName}</Text>
        <Text style={styles.item}>Saldo actual:</Text>
        <Text style={[styles.balanceText, getBalanceStyle(Number(currentCar?.balance || 0))]}>
          {formatCurrency(currentCar?.balance || 0)}
        </Text>
      </View>

      <Pressable
        style={styles.button}
        onPress={() => router.push('/(protected)/movement')}
      >
        <Text style={styles.buttonText}>Registrar movimiento</Text>
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={() => router.push('/(protected)/loads/history')}
      >
        <Text style={styles.secondaryButtonText}>Ver historial</Text>
      </Pressable>

      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Cerrar sesión</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7fb',
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 18,
  },
  item: {
    fontSize: 16,
    color: '#374151',
    marginBottom: 10,
  },
  balanceText: {
    fontSize: 28,
    fontWeight: '800',
  },
  positiveBalance: {
    color: '#15803d',
  },
  negativeBalance: {
    color: '#b91c1c',
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#e5e7eb',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 12,
  },
  secondaryButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '700',
  },
  logoutButton: {
    backgroundColor: '#dc2626',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});

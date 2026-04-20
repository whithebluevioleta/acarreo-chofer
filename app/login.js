// app/login.js
import { router } from 'expo-router';
import { signInAnonymously } from 'firebase/auth';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { auth } from '../src/config/firebase';
import { useDriverAuth } from '../src/hooks/useDriverAuth';
import { getCarByPlatesAndPin } from '../src/services/carService';

function normalizePlatesInput(value) {
  return value.toUpperCase().replace(/\s+/g, '');
}

export default function LoginScreen() {
  const { driverCar, setDriverSession, loading, setLoading } = useDriverAuth();

  const [plates, setPlates] = useState('');
  const [pin, setPin] = useState('');

  useEffect(() => {
    if (driverCar?.id) {
      router.replace('/(protected)/dashboard');
    }
  }, [driverCar]);

  const handleLogin = async () => {
    if (!plates.trim() || !/^\d{6}$/.test(pin)) {
      Alert.alert('Faltan datos', 'Escribe placas y un PIN válido de 6 dígitos.');
      return;
    }

    try {
      setLoading(true);

      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }

      const car = await getCarByPlatesAndPin(plates, pin);
      setDriverSession(car);
      router.replace('/(protected)/dashboard');
    } catch (error) {
      Alert.alert('Error', error.message || 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Login Chofer</Text>
        <Text style={styles.subtitle}>Solo entra un carro previamente registrado</Text>

        <Text style={styles.label}>Placas</Text>
        <TextInput
          value={plates}
          onChangeText={(text) => setPlates(normalizePlatesInput(text))}
          placeholder="ABC1234"
          autoCapitalize="characters"
          autoCorrect={false}
          editable={!loading}
          style={styles.input}
        />

        <Text style={[styles.label, styles.spaced]}>PIN</Text>
        <TextInput
          value={pin}
          onChangeText={(text) => setPin(text.replace(/\D/g, '').slice(0, 6))}
          placeholder="000000"
          keyboardType="number-pad"
          editable={!loading}
          style={styles.input}
        />

        <Pressable
          onPress={handleLogin}
          style={({ pressed }) => [
            styles.button,
            pressed && !loading ? styles.buttonPressed : null,
            loading ? styles.buttonDisabled : null,
          ]}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Entrar</Text>
          )}
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={() => router.replace('/')}>
          <Text style={styles.secondaryButtonText}>Volver</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7fb',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#6b7280',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 8,
  },
  spaced: {
    marginTop: 18,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: '#ffffff',
    fontSize: 16,
    color: '#111827',
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 12,
  },
  buttonPressed: {
    opacity: 0.9,
  },
  buttonDisabled: {
    opacity: 0.7,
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
  },
  secondaryButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '700',
  },
});
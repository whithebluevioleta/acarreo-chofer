// FILE: app/unauthorized.js
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function UnauthorizedScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Acceso no autorizado</Text>
      <Text style={styles.text}>El carro no existe, está inactivo o el PIN no coincide.</Text>

      <Pressable style={styles.button} onPress={() => router.replace('/login')}>
        <Text style={styles.buttonText}>Volver al login</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  text: {
    fontSize: 16,
    color: '#4b5563',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
});
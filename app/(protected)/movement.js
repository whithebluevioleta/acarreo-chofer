// app/(protected)/movement.js
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PRICE_LABELS, PRICE_TYPES } from '../../src/constants/app';
import { useDriverAuth } from '../../src/hooks/useDriverAuth';
import {
  buildMovementPreview,
  createDriverMovement,
} from '../../src/services/movementService';
import { getActiveGroupPrices } from '../../src/services/priceService';
import { formatCurrency } from '../../src/utils/currency';
import { digitsToTonsInput, tonsInputToKg } from '../../src/utils/tons';

function sanitizeMoneyInput(value) {
  const cleaned = String(value || '')
    .replace(',', '.')
    .replace(/[^0-9.]/g, '');

  const parts = cleaned.split('.');

  if (parts.length <= 1) {
    return cleaned;
  }

  return `${parts[0]}.${parts.slice(1).join('')}`;
}

function getBalanceStyle(value) {
  return value < 0 ? styles.negativeBalance : styles.positiveBalance;
}

export default function MovementScreen() {
  const { driverCar, setDriverSession } = useDriverAuth();

  const [tonsInput, setTonsInput] = useState('');
  const [depositInput, setDepositInput] = useState('');
  const [selectedType, setSelectedType] = useState('seco');
  const [prices, setPrices] = useState([]);
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [saving, setSaving] = useState(false);
  const [screenError, setScreenError] = useState('');

  useEffect(() => {
    const loadPrices = async () => {
      try {
        setLoadingPrices(true);
        setScreenError('');
        const items = await getActiveGroupPrices(driverCar?.groupId);
        setPrices(items);
      } catch (error) {
        setScreenError(error.message || 'No se pudieron cargar los precios.');
      } finally {
        setLoadingPrices(false);
      }
    };

    if (driverCar?.groupId) {
      loadPrices();
    }
  }, [driverCar?.groupId]);

  const pricesMap = useMemo(
    () => new Map(prices.map((item) => [item.type, item])),
    [prices]
  );

  const selectedPrice = pricesMap.get(selectedType);
  const selectedPriceValue = Number(selectedPrice?.price || 0);
  const weightKg = selectedType === 'viaje' ? 0 : tonsInputToKg(tonsInput);
  const numericDeposit = Number(depositInput || 0);

  const preview = useMemo(() => {
    try {
      return buildMovementPreview({
        currentBalance: driverCar?.balance || 0,
        type: selectedType,
        weightKg,
        priceUsed: selectedPriceValue,
        depositAmount: numericDeposit,
      });
    } catch {
      return {
        startingBalance: Number(driverCar?.balance || 0),
        depositAmount: 0,
        chargeAmount: 0,
        endingBalance: Number(driverCar?.balance || 0),
        typeLabel: '-',
      };
    }
  }, [driverCar?.balance, selectedType, weightKg, selectedPriceValue, numericDeposit]);

  const handleSave = async () => {
    if (!driverCar?.id || !driverCar?.groupId) {
      Alert.alert('Error', 'No se encontró el carro del chofer.');
      return;
    }

    if (!selectedPrice) {
      Alert.alert('Error', 'No hay precio activo para ese tipo de abono.');
      return;
    }

    if (selectedType !== 'viaje' && tonsInput && (Number.isNaN(weightKg) || weightKg < 0)) {
      Alert.alert('Dato inválido', 'Las toneladas no son válidas.');
      return;
    }

    if (depositInput && (Number.isNaN(numericDeposit) || numericDeposit < 0)) {
      Alert.alert('Dato inválido', 'El depósito no es válido.');
      return;
    }

    try {
      setSaving(true);

      const result = await createDriverMovement({
        groupId: driverCar.groupId,
        carId: driverCar.id,
        currentBalance: driverCar.balance || 0,
        type: selectedType,
        weightKg,
        priceUsed: selectedPriceValue,
        depositAmount: numericDeposit,
      });

      setDriverSession({
        ...driverCar,
        balance: result.endingBalance,
      });

      Alert.alert('Listo', 'Movimiento registrado correctamente.', [
        {
          text: 'Aceptar',
          onPress: () => {
            setTonsInput('');
            setDepositInput('');
            setSelectedType('seco');
            router.replace('/(protected)/dashboard');
          },
        },
      ]);
    } catch (error) {
      Alert.alert('Error', error.message || 'No se pudo guardar el movimiento.');
    } finally {
      setSaving(false);
    }
  };

  if (loadingPrices) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.helper}>Cargando precios...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboard}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 24 : 0}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Registrar movimiento</Text>
        <Text style={styles.subtitle}>{driverCar?.plates || '-'}</Text>

        {!!screenError && <Text style={styles.error}>{screenError}</Text>}

        <View style={styles.card}>
          <Text style={styles.label}>Toneladas</Text>
          {selectedType !== 'viaje' ? (
            <>
              <TextInput
                value={tonsInput}
                onChangeText={(text) => setTonsInput(digitsToTonsInput(text))}
                placeholder="0.000"
                keyboardType="number-pad"
                returnKeyType="done"
                editable={!saving}
                style={styles.input}
              />
              <Text style={styles.hint}>Ejemplo: 14560 → 14.560</Text>
            </>
          ) : (
            <View style={styles.readOnlyBox}>
              <Text style={styles.readOnlyText}>No aplica para viaje</Text>
            </View>
          )}

          <Text style={[styles.label, styles.spaced]}>Tipo de abono</Text>
          {PRICE_TYPES.map((type) => {
            const item = pricesMap.get(type);
            const isSelected = selectedType === type;
            const isDisabled = !item;

            return (
              <Pressable
                key={type}
                style={[
                  styles.optionButton,
                  isSelected ? styles.optionButtonSelected : null,
                  isDisabled ? styles.optionButtonDisabled : null,
                ]}
                onPress={() => {
                  if (!isDisabled && !saving) {
                    setSelectedType(type);
                  }
                }}
                disabled={isDisabled || saving}
              >
                <Text style={[styles.optionTitle, isSelected ? styles.optionTitleSelected : null]}>
                  {PRICE_LABELS[type]}
                </Text>
                <Text style={[styles.optionPrice, isSelected ? styles.optionPriceSelected : null]}>
                  {item ? formatCurrency(item.price) : 'Sin precio activo'}
                </Text>
              </Pressable>
            );
          })}

          <Text style={[styles.label, styles.spaced]}>Depósito</Text>
          <TextInput
            value={depositInput}
            onChangeText={(text) => setDepositInput(sanitizeMoneyInput(text))}
            placeholder="0"
            keyboardType="decimal-pad"
            returnKeyType="done"
            editable={!saving}
            style={styles.input}
          />

          <Text style={[styles.label, styles.spaced]}>Vista previa</Text>

          <View style={styles.previewRow}>
            <Text style={styles.previewLabel}>Saldo inicial</Text>
            <Text style={[styles.previewValue, getBalanceStyle(preview.startingBalance)]}>
              {formatCurrency(preview.startingBalance)}
            </Text>
          </View>

          <View style={styles.previewRow}>
            <Text style={styles.previewLabel}>Carga</Text>
            <Text style={styles.previewValue}>{preview.typeLabel}</Text>
          </View>

          <View style={styles.previewRow}>
            <Text style={styles.previewLabel}>Costo carga</Text>
            <Text style={styles.previewValue}>{formatCurrency(preview.chargeAmount)}</Text>
          </View>

          <View style={styles.previewRow}>
            <Text style={styles.previewLabel}>Depósito</Text>
            <Text style={styles.previewValue}>{formatCurrency(preview.depositAmount)}</Text>
          </View>

          <View style={styles.previewRow}>
            <Text style={styles.previewLabel}>Saldo final</Text>
            <Text style={[styles.previewValue, getBalanceStyle(preview.endingBalance)]}>
              {formatCurrency(preview.endingBalance)}
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && !saving ? styles.buttonPressed : null,
            saving ? styles.buttonDisabled : null,
          ]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Guardar</Text>}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
    backgroundColor: '#f4f7fb',
  },
  container: {
    flex: 1,
    backgroundColor: '#f4f7fb',
  },
  content: {
    padding: 20,
    paddingBottom: 48,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    padding: 24,
  },
  helper: {
    marginTop: 12,
    fontSize: 15,
    color: '#4b5563',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2563eb',
    marginTop: 6,
    marginBottom: 18,
  },
  error: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 18,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 4,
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
  hint: {
    marginTop: 8,
    fontSize: 13,
    color: '#6b7280',
  },
  readOnlyBox: {
    height: 52,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    backgroundColor: '#f9fafb',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  readOnlyText: {
    fontSize: 16,
    color: '#6b7280',
  },
  optionButton: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    backgroundColor: '#ffffff',
  },
  optionButtonSelected: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  optionButtonDisabled: {
    opacity: 0.5,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  optionTitleSelected: {
    color: '#ffffff',
  },
  optionPrice: {
    marginTop: 4,
    fontSize: 14,
    color: '#4b5563',
  },
  optionPriceSelected: {
    color: '#dbeafe',
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 12,
  },
  previewLabel: {
    fontSize: 15,
    color: '#374151',
    flex: 1,
  },
  previewValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
    textAlign: 'right',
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
});
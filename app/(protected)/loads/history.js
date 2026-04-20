// FILE: app/(protected)/loads/history.js
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useDriverAuth } from '../../../src/hooks/useDriverAuth';
import { getDriverHistoryRows } from '../../../src/services/historyService';
import { formatCurrency } from '../../../src/utils/currency';
import { formatFirestoreShortDate } from '../../../src/utils/dates';

function getBalanceStyle(value) {
  return value < 0 ? styles.negativeText : styles.positiveText;
}

export default function LoadHistoryScreen() {
  const { driverCar } = useDriverAuth();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [screenError, setScreenError] = useState('');

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        setScreenError('');
        const historyRows = await getDriverHistoryRows(driverCar);
        setRows(historyRows);
      } catch (error) {
        setScreenError(error.message || 'No se pudo cargar el historial.');
      } finally {
        setLoading(false);
      }
    };

    if (driverCar?.id) {
      loadHistory();
    }
  }, [driverCar]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.helper}>Cargando historial...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Historial</Text>
      <Text style={styles.subtitle}>{driverCar?.plates || '-'}</Text>

      {!!screenError && <Text style={styles.error}>{screenError}</Text>}

      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, styles.dateCol]}>Fecha</Text>
        <Text style={[styles.headerCell, styles.balanceCol]}>Saldo ini</Text>
        <Text style={[styles.headerCell, styles.typeCol]}>Tipo abono</Text>
        <Text style={[styles.headerCell, styles.depositCol]}>Depósito</Text>
        <Text style={[styles.headerCell, styles.balanceCol]}>Saldo final</Text>
      </View>

      {rows.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No hay movimientos registrados</Text>
          <Text style={styles.emptyText}>Aquí aparecerán tus movimientos.</Text>
        </View>
      ) : (
        rows.map((item) => (
          <View key={item.id} style={styles.tableRow}>
            <Text style={[styles.bodyCell, styles.dateCol]}>
              {formatFirestoreShortDate(item.createdAt)}
            </Text>

            <Text
              style={[
                styles.bodyCell,
                styles.balanceCol,
                getBalanceStyle(Number(item.startingBalance || 0)),
              ]}
            >
              {formatCurrency(item.startingBalance || 0)}
            </Text>

            <Text style={[styles.bodyCell, styles.typeCol]}>
              {item.typeLabel || '-'}
            </Text>

            <Text style={[styles.bodyCell, styles.depositCol]}>
              {formatCurrency(item.depositAmount || 0)}
            </Text>

            <Text
              style={[
                styles.bodyCell,
                styles.balanceCol,
                getBalanceStyle(Number(item.endingBalance || 0)),
              ]}
            >
              {formatCurrency(item.endingBalance || 0)}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7fb',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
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
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
    paddingBottom: 10,
    marginBottom: 8,
  },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    marginBottom: 10,
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  headerCell: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
    paddingRight: 8,
  },
  bodyCell: {
    fontSize: 12,
    color: '#111827',
    paddingRight: 8,
  },
  dateCol: {
    flex: 1.1,
  },
  balanceCol: {
    flex: 1.3,
  },
  typeCol: {
    flex: 1.9,
  },
  depositCol: {
    flex: 1.2,
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: '#4b5563',
  },
  positiveText: {
    color: '#166534',
  },
  negativeText: {
    color: '#b91c1c',
  },
});
import React from 'react';
import { Modal, StyleSheet, Text, View, Pressable, Platform } from 'react-native';
import { useVentas } from '../context/VentasContext';
import { formatMoney } from '../utils/format';
import { colors } from '../theme';
import { Ionicons } from '@expo/vector-icons';

export function VentaSuccessModal() {
  const { saleInfo, setSaleInfo } = useVentas();

  if (!saleInfo) return null;

  return (
    <Modal
      transparent
      animationType="slide"
      visible={!!saleInfo}
      onRequestClose={() => setSaleInfo(null)}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Ionicons name="sparkles" size={44} color={colors.comboGreen} />
            </View>
            <Text style={styles.title}>¡Venta Realizada!</Text>
          </View>

          <View style={styles.content}>
            <View style={styles.totalContainer}>
              <Text style={styles.label}>Recibido</Text>
              <Text style={styles.totalValue}>{formatMoney(saleInfo.total)}</Text>
            </View>

            <View style={styles.statsContainer}>
              <View style={[styles.statBox, styles.statBoxReinvest]}>
                <Text style={[styles.statLabel, styles.statLabelReinvest]}>📦 REINVERTIR</Text>
                <Text style={[styles.statValue, styles.statValueReinvest]}>{formatMoney(saleInfo.reinvest)}</Text>
              </View>
              <View style={[styles.statBox, styles.statBoxProfit]}>
                <Text style={[styles.statLabel, styles.statLabelProfit]}>✨ GANANCIA</Text>
                <Text style={[styles.statValue, styles.statValueProfit]}>{formatMoney(saleInfo.profit)}</Text>
              </View>
            </View>
            
            <Text style={styles.hint}>Basado en tus ajustes de producción.</Text>
          </View>

          <Pressable 
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]} 
            onPress={() => setSaleInfo(null)}
          >
            <Text style={styles.btnTxt}>Excelente</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(42, 15, 2, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 32,
    width: '100%',
    maxWidth: 360,
    padding: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 15 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
      },
      android: { elevation: 24 },
    }),
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 4,
    borderColor: '#dcfce7',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  content: {
    marginBottom: 24,
  },
  totalContainer: {
    backgroundColor: colors.bgPrimary,
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  label: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  totalValue: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.brownieRich,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    padding: 16,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statBoxReinvest: {
    backgroundColor: '#fff7ed',
    borderWidth: 1.5,
    borderColor: '#ffedd5',
  },
  statBoxProfit: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1.5,
    borderColor: '#dcfce7',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 6,
    textAlign: 'center',
  },
  statLabelReinvest: { color: colors.brownieCaramel },
  statLabelProfit: { color: colors.comboGreen },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  statValueReinvest: { color: colors.brownieRich },
  statValueProfit: { color: colors.comboGreen },
  hint: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 20,
    opacity: 0.7,
    fontStyle: 'italic',
  },
  btn: {
    backgroundColor: colors.brownieRich,
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: colors.brownieRich,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: { elevation: 6 },
    }),
  },
  btnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  btnTxt: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 17,
  },
});

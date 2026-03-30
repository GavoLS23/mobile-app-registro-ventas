import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVentas } from '../context/VentasContext';
import { formatMoney } from '../utils/format';
import { colors } from '../theme';
import type { Periodo } from '../types';

const PERIODOS: { id: Periodo; label: string }[] = [
  { id: 'hoy', label: 'Hoy' },
  { id: 'semana', label: 'Semana' },
  { id: 'mes', label: 'Mes' },
  { id: 'todo', label: 'Todo' },
];

export function ResumenScreen() {
  const { stock, cfg, periodo, setPeriodo, resumenStats } = useVentas();
  const s = resumenStats;
  const margenClass =
    s.margenPct > 0 ? styles.margenPos : s.margenPct < 0 ? styles.margenNeg : styles.margenZero;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.h1}>🍫 Dulce Viaje</Text>
        <Text style={styles.sub}>Con inventario</Text>
      </View>

      <View style={styles.stockRow}>
        <View style={[styles.stockCard, stock.brownie < cfg.stockMin && styles.lowStock]}>
          <Text style={styles.stockIcon}>🍫</Text>
          <Text style={styles.stockTitle}>Brownies</Text>
          <Text style={styles.stockAmt}>{stock.brownie}</Text>
          <Text style={styles.stockUnit}>piezas</Text>
          {stock.brownie < cfg.stockMin && (
            <View style={styles.badge}>
              <Text style={styles.badgeTxt}>⚠️ Stock bajo</Text>
            </View>
          )}
        </View>
        <View style={[styles.stockCard, stock.gomita < cfg.stockMin && styles.lowStock]}>
          <Text style={styles.stockIcon}>🍬</Text>
          <Text style={styles.stockTitle}>Gomitas</Text>
          <Text style={styles.stockAmt}>{stock.gomita}</Text>
          <Text style={styles.stockUnit}>paquetes</Text>
          {stock.gomita < cfg.stockMin && (
            <View style={styles.badge}>
              <Text style={styles.badgeTxt}>⚠️ Stock bajo</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.periodRow}>
        {PERIODOS.map((p) => (
          <Pressable
            key={p.id}
            style={[styles.periodBtn, periodo === p.id && styles.periodBtnActive]}
            onPress={() => setPeriodo(p.id)}
          >
            <Text style={[styles.periodBtnText, periodo === p.id && styles.periodBtnTextActive]}>
              {p.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💰 Finanzas</Text>
        <View style={styles.statGrid}>
          <View style={[styles.statCard, styles.statFull]}>
            <Text style={styles.statLabel}>Ingresos totales</Text>
            <Text style={[styles.statValue, styles.green]}>{formatMoney(s.ingresos)}</Text>
            <Text style={styles.statSub}>{s.ventas.length} ventas</Text>
          </View>
          
          <View style={styles.statGrid2}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Reinversión (Ventas)</Text>
              <Text style={[styles.statValue, styles.orange]}>{formatMoney(s.reinversionVentas)}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Ganancia (Ventas)</Text>
              <Text style={[styles.statValue, styles.green]}>{formatMoney(s.gananciaVentas)}</Text>
            </View>
          </View>

          <View style={styles.statGrid2}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Costos producción</Text>
              <Text style={[styles.statValue, styles.red]}>{formatMoney(s.costos)}</Text>
              <Text style={styles.statSub}>{s.tandas.length} registros prod.</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Ganancia neta global</Text>
              <Text style={[styles.statValue, s.ganancia >= 0 ? styles.green : styles.red]}>
                {formatMoney(s.ganancia)}
              </Text>
              <Text style={[styles.margenPill, margenClass]}>{s.margenPct}% margen</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🛍 Ventas por producto</Text>
        <View style={styles.triple}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>🍫 Brownie</Text>
            <Text style={styles.statValueBig}>{s.cntB}</Text>
            <Text style={styles.statSub}>{formatMoney(s.ingB)}</Text>
          </View>
          <View style={[styles.statCard, styles.accentGomita]}>
            <Text style={styles.statLabel}>🍬 Gomita</Text>
            <Text style={styles.statValueBig}>{s.cntG}</Text>
            <Text style={styles.statSub}>{formatMoney(s.ingG)}</Text>
          </View>
          <View style={[styles.statCard, styles.accentCombo]}>
            <Text style={styles.statLabel}>🎁 Combo</Text>
            <Text style={styles.statValueBig}>{s.cntC}</Text>
            <Text style={styles.statSub}>{formatMoney(s.ingC)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🏭 Producción</Text>
        <View style={styles.statGrid2}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>🍫 Lotes brownie</Text>
            <Text style={styles.statValueBig}>{s.tBLen}</Text>
            <Text style={styles.statSub}>
              {s.pzB} pzas · {formatMoney(s.cB)}
            </Text>
          </View>
          <View style={[styles.statCard, styles.accentGomita]}>
            <Text style={styles.statLabel}>🍬 Lotes gomita</Text>
            <Text style={styles.statValueBig}>{s.tGLen}</Text>
            <Text style={styles.statSub}>
              {s.pzG} pqts · {formatMoney(s.cG)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📉 Merma (sin venta)</Text>
        <View style={styles.statGrid2}>
          <View style={[styles.statCard, styles.accentMerma]}>
            <Text style={styles.statLabel}>🍫 Piezas</Text>
            <Text style={styles.statValueBig}>{s.merB}</Text>
            <Text style={styles.statSub}>brownie</Text>
          </View>
          <View style={[styles.statCard, styles.accentMerma]}>
            <Text style={styles.statLabel}>🍬 Paquetes</Text>
            <Text style={styles.statValueBig}>{s.merG}</Text>
            <Text style={styles.statSub}>gomita</Text>
          </View>
        </View>
        <View style={[styles.statCard, styles.accentMerma, styles.mermaValorCard]}>
          <Text style={styles.statLabel}>Valor estimado (PVP período)</Text>
          <Text style={[styles.statValue, styles.mermaValorNum]}>{formatMoney(s.merValor)}</Text>
          <Text style={styles.statSub}>
            {s.mermaLen > 0 ? `${s.mermaLen} movimientos · no es ingreso` : 'Sin merma en el período'}
          </Text>
        </View>
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgPrimary },
  scroll: { flex: 1, backgroundColor: colors.bgPrimary },
  content: { paddingBottom: 32 },
  header: {
    backgroundColor: colors.brownieDeep,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    marginBottom: 8,
  },
  h1: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.brownieGold,
  },
  sub: {
    fontSize: 11,
    color: colors.brownieGold,
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '600',
  },
  stockRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, marginBottom: 16 },
  stockCard: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
  },
  lowStock: { borderColor: colors.warningOrange },
  stockIcon: { fontSize: 28 },
  stockTitle: { fontSize: 11, color: colors.textSecondary, marginTop: 4, textAlign: 'center' },
  stockAmt: { fontSize: 28, fontWeight: '700', color: colors.textPrimary },
  stockUnit: { fontSize: 12, color: colors.textSecondary },
  badge: {
    marginTop: 8,
    backgroundColor: '#fff0e0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeTxt: { fontSize: 10, color: colors.warningOrange, fontWeight: '600' },
  periodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  periodBtn: {
    flexGrow: 1,
    minWidth: '22%',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: colors.borderMedium,
    backgroundColor: colors.bgCard,
  },
  periodBtnActive: {
    backgroundColor: colors.brownieRich,
    borderColor: colors.brownieRich,
  },
  periodBtnText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  periodBtnTextActive: { color: '#fff' },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statGrid: { gap: 10 },
  statGrid2: { flexDirection: 'row', gap: 10 },
  statFull: { width: '100%' },
  statCard: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
    flex: 1,
  },
  triple: { flexDirection: 'row', gap: 8 },
  accentGomita: { backgroundColor: '#fff5f7' },
  accentCombo: { backgroundColor: '#e8f5e9' },
  accentMerma: { backgroundColor: '#fff8e1' },
  mermaValorCard: { marginTop: 10, width: '100%' },
  mermaValorNum: { color: colors.warningOrange },
  statLabel: { fontSize: 11, color: colors.textSecondary, marginBottom: 4 },
  statValue: { fontSize: 22, fontWeight: '700' },
  statValueBig: { fontSize: 24, fontWeight: '700', color: colors.textPrimary },
  statSub: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
  green: { color: colors.comboGreen },
  red: { color: colors.gomitaRed },
  orange: { color: colors.warningOrange },
  margenPill: {
    marginTop: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '600',
  },
  margenPos: { backgroundColor: '#e8f5e9', color: colors.comboGreen },
  margenNeg: { backgroundColor: '#ffebee', color: colors.gomitaRed },
  margenZero: { backgroundColor: colors.borderLight, color: colors.textSecondary },
});

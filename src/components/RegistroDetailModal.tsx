import React from 'react';
import { Modal, StyleSheet, Text, View, Pressable, Platform } from 'react-native';
import { formatMoney, formatDate, formatTandaCantidad } from '../utils/format';
import { colors } from '../theme';
import { Ionicons } from '@expo/vector-icons';
import type { Registro, RegistroVenta, RegistroTanda, RegistroMerma, Config } from '../types';

interface RegistroDetailModalProps {
  registro: Registro | null;
  onClose: () => void;
  cfg: Config;
}

export function RegistroDetailModal({ registro, onClose, cfg }: RegistroDetailModalProps) {
  if (!registro) return null;

  const currentCostPerB = cfg.bPiezas > 0 ? cfg.bCosto / cfg.bPiezas : 0;
  const currentCostPerG = cfg.gPiezas > 0 ? cfg.gCosto / cfg.gPiezas : 0;
  const currentPriceB = cfg.precioB;
  const currentPriceG = cfg.precioG;

  const renderContent = () => {
    if (registro.tipo === 'venta') {
      const v = registro as RegistroVenta;
      const costPU = v.costoUnitarioH ?? (v.subtipo === 'brownie' ? currentCostPerB : v.subtipo === 'gomita' ? currentCostPerG : (currentCostPerB + currentCostPerG));
      const reinvest = v.cantidad * costPU;
      const profit = v.total - reinvest;

      return (
        <>
          <View style={styles.header}>
            <View style={styles.iconCircleWrapper}>
              <View style={[styles.iconCircle, { backgroundColor: '#e8f5e9', borderColor: '#c8e6c9' }]}>
                <Text style={styles.emoji}>{v.subtipo === 'brownie' ? '🍫' : v.subtipo === 'gomita' ? '🍬' : '🎁'}</Text>
              </View>
            </View>
            <Text style={styles.title}>Detalle de Venta</Text>
            <Text style={styles.date}>{formatDate(v.ts)}</Text>
          </View>

          <View style={styles.content}>
            <View style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemQty}>{v.cantidad}x</Text>
                <Text style={styles.itemName}>{v.subtipo.toUpperCase()}</Text>
              </View>
              <Text style={styles.itemTotal}>{formatMoney(v.total)}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statsContainer}>
              <View style={[styles.statBox, styles.statBoxReinvest]}>
                <Text style={[styles.statLabel, styles.statLabelReinvest]}>📦 REINVERTIR</Text>
                <Text style={[styles.statValue, styles.statValueReinvest]}>{formatMoney(reinvest)}</Text>
              </View>
              <View style={[styles.statBox, styles.statBoxProfit]}>
                <Text style={[styles.statLabel, styles.statLabelProfit]}>✨ GANANCIA</Text>
                <Text style={[styles.statValue, styles.statValueProfit]}>{formatMoney(profit)}</Text>
              </View>
            </View>
          </View>
        </>
      );
    }

    if (registro.tipo === 'tanda') {
      const t = registro as RegistroTanda;
      const totalPiezas = t.piezas * (t.cantidadTandas || 1);
      const precioVenta = t.precioVentaH ?? (t.subtipo === 'brownie' ? currentPriceB : currentPriceG);
      const ingresoPotencial = totalPiezas * precioVenta;
      const gananciaPotencial = ingresoPotencial - t.costo;
      const unitCost = t.costo / totalPiezas;

      return (
        <>
          <View style={styles.header}>
            <View style={[styles.iconCircle, { backgroundColor: '#fff3e0', borderColor: '#ffe0b2' }]}>
              <Text style={styles.emoji}>📦</Text>
            </View>
            <Text style={styles.title}>Producción {t.subtipo}</Text>
            <Text style={styles.date}>{formatDate(t.ts)}</Text>
          </View>

          <View style={styles.content}>
            <View style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemQty}>{formatTandaCantidad(t.cantidadTandas)}</Text>
                <Text style={styles.itemName}>Lotes {t.mediaTanda ? '(½)' : ''}</Text>
              </View>
              <Text style={styles.itemTotal}>-{formatMoney(t.costo)}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Total piezas:</Text>
              <Text style={styles.detailValue}>{totalPiezas} u.</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Costo unitario:</Text>
              <Text style={styles.detailValue}>{formatMoney(unitCost)}</Text>
            </View>

            <View style={styles.divider} />
            
            <View style={styles.statsContainer}>
              <View style={[styles.statBox, { backgroundColor: '#f0f9ff', borderColor: '#e0f2fe' }]}>
                <Text style={[styles.statLabel, { color: '#0369a1' }]}>💰 POTENCIAL</Text>
                <Text style={[styles.statValue, { color: '#0369a1' }]}>{formatMoney(ingresoPotencial)}</Text>
              </View>
              <View style={[styles.statBox, styles.statBoxProfit]}>
                <Text style={[styles.statLabel, styles.statLabelProfit]}>✨ G. NETA POT.</Text>
                <Text style={[styles.statValue, styles.statValueProfit]}>{formatMoney(gananciaPotencial)}</Text>
              </View>
            </View>
          </View>
        </>
      );
    }

    if (registro.tipo === 'merma') {
      const m = registro as RegistroMerma;
      const costPU = m.costoUnitarioH ?? (m.subtipo === 'brownie' ? currentCostPerB : currentCostPerG);
      
      const perdidaInversion = m.cantidad * costPU;
      const perdidaVenta = m.valorEstimado ?? (m.cantidad * (m.subtipo === 'brownie' ? currentPriceB : currentPriceG));

      return (
        <>
          <View style={styles.header}>
            <View style={[styles.iconCircle, { backgroundColor: '#fee2e2', borderColor: '#fecaca' }]}>
              <Text style={styles.emoji}>📉</Text>
            </View>
            <Text style={styles.title}>Registro de Merma</Text>
            <Text style={styles.date}>{formatDate(m.ts)}</Text>
          </View>

          <View style={styles.content}>
            <View style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={[styles.itemQty, { color: colors.gomitaRed }]}>{m.cantidad}x</Text>
                <Text style={styles.itemName}>{m.subtipo.toUpperCase()}</Text>
              </View>
              <Text style={[styles.itemTotal, { color: colors.gomitaRed }]}>{formatMoney(perdidaVenta)}</Text>
            </View>

            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.infoBoxText}>Esta cantidad se restó de tu inventario sin generar ingresos.</Text>
            </View>

            <View style={styles.divider} />
            
            <View style={styles.statsContainer}>
              <View style={[styles.statBox, { backgroundColor: '#fff1f2', borderColor: '#ffe4e6' }]}>
                <Text style={[styles.statLabel, { color: '#be123c' }]}>💸 COSTO REAL</Text>
                <Text style={[styles.statValue, { color: '#be123c' }]}>{formatMoney(perdidaInversion)}</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: '#f8fafc', borderColor: '#f1f5f9' }]}>
                <Text style={[styles.statLabel, { color: '#475569' }]}>🚫 DEJÓ DE ENTRAR</Text>
                <Text style={[styles.statValue, { color: '#475569' }]}>{formatMoney(perdidaVenta)}</Text>
              </View>
            </View>
          </View>
        </>
      );
    }
    return null;
  };

  return (
    <Modal transparent animationType="fade" visible={!!registro} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.textSecondary} />
          </Pressable>

          {renderContent()}
          
          <Text style={styles.hint}>
            {registro.tipo === 'tanda' ? 'Proyección basada en precios de venta actuales.' : 'Basado en tus costos de producción configurados.'}
          </Text>
        </View>

        <Pressable style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]} onPress={onClose}>
          <Text style={styles.btnTxt}>Entendido</Text>
        </Pressable>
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
    padding: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 32,
    width: '100%',
    maxWidth: 360,
    padding: 24,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 15 },
      android: { elevation: 12 },
    }),
  },
  closeBtn: { position: 'absolute', right: 20, top: 20, zIndex: 10, padding: 4 },
  header: { alignItems: 'center', marginBottom: 20 },
  iconCircleWrapper: { marginBottom: 12 },
  iconCircle: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center', borderWidth: 2 },
  emoji: { fontSize: 32 },
  title: { fontSize: 22, fontWeight: '900', color: colors.textPrimary, textAlign: 'center' },
  date: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  content: { marginBottom: 20 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  itemInfo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemQty: { fontSize: 20, fontWeight: '800', color: colors.brownieRich },
  itemName: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, letterSpacing: 0.5 },
  itemTotal: { fontSize: 20, fontWeight: '900', color: colors.textPrimary },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  detailLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  detailValue: { fontSize: 13, color: colors.textPrimary, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.borderLight, marginVertical: 16 },
  statsContainer: { flexDirection: 'row', gap: 10 },
  statBox: { flex: 1, padding: 12, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  statBoxReinvest: { backgroundColor: '#fff7ed', borderColor: '#ffedd5' },
  statBoxProfit: { backgroundColor: '#f0fdf4', borderColor: '#dcfce7' },
  statLabel: { fontSize: 9, fontWeight: '800', marginBottom: 4, textAlign: 'center' },
  statLabelReinvest: { color: colors.brownieCaramel },
  statLabelProfit: { color: colors.comboGreen },
  statValue: { fontSize: 14, fontWeight: '800' },
  statValueReinvest: { color: colors.brownieRich },
  statValueProfit: { color: colors.comboGreen },
  infoBox: { flexDirection: 'row', backgroundColor: '#f8fafc', padding: 10, borderRadius: 12, marginTop: 12, gap: 8, alignItems: 'center' },
  infoBoxText: { flex: 1, fontSize: 11, color: colors.textSecondary, lineHeight: 14 },
  hint: { fontSize: 11, color: colors.textSecondary, textAlign: 'center', marginTop: 16, opacity: 0.6, fontStyle: 'italic' },
  btn: { backgroundColor: colors.brownieRich, paddingVertical: 16, borderRadius: 18, alignItems: 'center', width: '100%', maxWidth: 360, marginTop: 16 },
  btnPressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  btnTxt: { color: '#fff', fontWeight: '800', fontSize: 16 },
});

import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVentas } from '../context/VentasContext';
import { formatMoney } from '../utils/format';
import { colors } from '../theme';

export function ProduccionScreen() {
  const { cfg, stock, registrarTandasMultiples, registrarMerma } = useVentas();
  /** Enteros: lotes completos, o lotes “mitad” si el switch está activo (cada +1 = una media tanda). */
  const [lotesB, setLotesB] = useState(0);
  const [lotesG, setLotesG] = useState(0);
  const [mediaB, setMediaB] = useState(false);
  const [mediaG, setMediaG] = useState(false);

  const [merB, setMerB] = useState(0);
  const [merG, setMerG] = useState(0);

  const setMediaBWrapped = (on: boolean) => {
    setMediaB(on);
    setLotesB(0);
  };
  const setMediaGWrapped = (on: boolean) => {
    setMediaG(on);
    setLotesG(0);
  };

  const piezasB = mediaB ? cfg.bPiezas / 2 : cfg.bPiezas;
  const costoB = mediaB ? cfg.bCosto / 2 : cfg.bCosto;
  const piezasG = mediaG ? cfg.gPiezas / 2 : cfg.gPiezas;
  const costoG = mediaG ? cfg.gCosto / 2 : cfg.gCosto;

  const costoTotal = costoB * lotesB + costoG * lotesG;
  const unidadesTotal = piezasB * lotesB + piezasG * lotesG;

  const adj = (t: 'brownie' | 'gomita', d: number) => {
    if (t === 'brownie') setLotesB((c) => Math.min(100, Math.max(0, c + d)));
    else setLotesG((c) => Math.min(100, Math.max(0, c + d)));
  };

  const onRegisterProd = () => {
    registrarTandasMultiples({
      cantidadesTandas: { brownie: lotesB, gomita: lotesG },
      mediaTanda: { brownie: mediaB, gomita: mediaG },
    });
    setLotesB(0);
    setLotesG(0);
    setMediaB(false);
    setMediaG(false);
  };

  const onRegisterMerma = () => {
    registrarMerma({ brownie: merB, gomita: merG });
    setMerB(0);
    setMerG(0);
  };

  const merValorPreview = useMemo(
    () => merB * cfg.precioB + merG * cfg.precioG,
    [merB, merG, cfg.precioB, cfg.precioG],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Producción</Text>
        <Text style={styles.subtitle}>Registra lotes que entran a inventario</Text>

        <View style={[styles.tCard, lotesB > 0 && styles.tCardSel]}>
          <View style={styles.tHead}>
            <Text style={styles.tIcon}>🍫</Text>
            <View style={styles.tHeadText}>
              <Text style={styles.tName}>Brownies</Text>
              <Text style={styles.tBadge}>Lote</Text>
            </View>
          </View>
          <View style={styles.tStats}>
            <View>
              <Text style={styles.tLab}>Piezas / lote</Text>
              <Text style={styles.tVal}>{piezasB}</Text>
            </View>
            <View>
              <Text style={styles.tLab}>Costo / lote</Text>
              <Text style={styles.tVal}>{formatMoney(costoB)}</Text>
            </View>
          </View>
          <View style={styles.qRow}>
            <Pressable style={styles.qBtn} onPress={() => adj('brownie', -1)} hitSlop={8}>
              <Text style={styles.qBtnT}>−</Text>
            </Pressable>
            <View style={styles.qDisplay}>
              <Text style={styles.qDisplayNum}>{lotesB}</Text>
              <Text style={styles.qDisplayHint}>{mediaB ? 'lotes ½' : 'lotes'}</Text>
            </View>
            <Pressable style={styles.qBtn} onPress={() => adj('brownie', 1)} hitSlop={8}>
              <Text style={styles.qBtnT}>+</Text>
            </Pressable>
          </View>
          <View style={styles.swRow}>
            <Text style={styles.swLab}>Media tanda ({cfg.bPiezas / 2} pzas por lote)</Text>
            <Switch
              value={mediaB}
              onValueChange={setMediaBWrapped}
              trackColor={{ false: '#ccc', true: colors.brownieCaramel }}
            />
          </View>
        </View>

        <View style={[styles.tCard, styles.tCardG, lotesG > 0 && styles.tCardSelG]}>
          <View style={styles.tHead}>
            <Text style={styles.tIcon}>🍬</Text>
            <View style={styles.tHeadText}>
              <Text style={styles.tName}>Gomitas</Text>
              <Text style={[styles.tBadge, styles.tBadgeG]}>Lote</Text>
            </View>
          </View>
          <View style={styles.tStats}>
            <View>
              <Text style={styles.tLab}>Pqts / lote</Text>
              <Text style={styles.tVal}>{piezasG}</Text>
            </View>
            <View>
              <Text style={styles.tLab}>Costo / lote</Text>
              <Text style={styles.tVal}>{formatMoney(costoG)}</Text>
            </View>
          </View>
          <View style={styles.qRow}>
            <Pressable style={styles.qBtn} onPress={() => adj('gomita', -1)} hitSlop={8}>
              <Text style={styles.qBtnT}>−</Text>
            </Pressable>
            <View style={styles.qDisplay}>
              <Text style={styles.qDisplayNum}>{lotesG}</Text>
              <Text style={styles.qDisplayHint}>{mediaG ? 'lotes ½' : 'lotes'}</Text>
            </View>
            <Pressable style={styles.qBtn} onPress={() => adj('gomita', 1)} hitSlop={8}>
              <Text style={styles.qBtnT}>+</Text>
            </Pressable>
          </View>
          <View style={styles.swRow}>
            <Text style={styles.swLab}>Media tanda ({cfg.gPiezas / 2} pqts por lote)</Text>
            <Switch
              value={mediaG}
              onValueChange={setMediaGWrapped}
              trackColor={{ false: '#ccc', true: colors.gomitaRed }}
            />
          </View>
        </View>

        <View style={styles.sum}>
          <View style={styles.sumR}>
            <Text style={styles.sumL}>🍫 Lotes brownie</Text>
            <Text style={styles.sumV}>{lotesB}</Text>
          </View>
          <View style={styles.sumR}>
            <Text style={styles.sumL}>🍬 Lotes gomita</Text>
            <Text style={styles.sumV}>{lotesG}</Text>
          </View>
          <View style={[styles.sumR, styles.sumTot]}>
            <Text style={styles.sumL}>Costo total</Text>
            <Text style={styles.sumV}>{formatMoney(costoTotal)}</Text>
          </View>
          <View style={styles.sumR}>
            <Text style={styles.sumL}>Unidades a inventario</Text>
            <Text style={styles.sumV}>
              {unidadesTotal} {unidadesTotal === 1 ? 'unidad' : 'unidades'}
            </Text>
          </View>
        </View>

        <Pressable
          style={[styles.btn, lotesB === 0 && lotesG === 0 && styles.btnDisabled]}
          onPress={onRegisterProd}
          disabled={lotesB === 0 && lotesG === 0}
        >
          <Text style={styles.btnTxt}>Registrar producción</Text>
        </Pressable>

        <View style={styles.divider} />

        <Text style={styles.mermaTitle}>Merma</Text>
        <Text style={styles.mermaSub}>
          Producto retirado del inventario sin venta (muestras, daño, caducidad…). Se descuenta stock y se
          registra el valor a precio de venta actual (referencia de pérdida potencial).
        </Text>

        <View style={styles.mermaRow}>
          <Text style={styles.mermaLab}>🍫 Piezas brownie</Text>
          <View style={styles.merControls}>
            <Pressable style={styles.merBtn} onPress={() => setMerB((n) => Math.max(0, n - 1))}>
              <Text style={styles.merBtnT}>−</Text>
            </Pressable>
            <Text style={styles.merVal}>{merB}</Text>
            <Pressable style={styles.merBtn} onPress={() => setMerB((n) => n + 1)}>
              <Text style={styles.merBtnT}>+</Text>
            </Pressable>
          </View>
          <Text style={styles.mermaStock}>disp. {stock.brownie}</Text>
        </View>

        <View style={styles.mermaRow}>
          <Text style={styles.mermaLab}>🍬 Paquetes gomita</Text>
          <View style={styles.merControls}>
            <Pressable style={styles.merBtn} onPress={() => setMerG((n) => Math.max(0, n - 1))}>
              <Text style={styles.merBtnT}>−</Text>
            </Pressable>
            <Text style={styles.merVal}>{merG}</Text>
            <Pressable style={styles.merBtn} onPress={() => setMerG((n) => n + 1)}>
              <Text style={styles.merBtnT}>+</Text>
            </Pressable>
          </View>
          <Text style={styles.mermaStock}>disp. {stock.gomita}</Text>
        </View>

        {(merB > 0 || merG > 0) && (
          <View style={styles.mermaValorBox}>
            <Text style={styles.mermaValorLab}>Total piezas / paquetes</Text>
            <Text style={styles.mermaValorDetail}>
              {merB > 0 ? `${merB} pzas brownie` : ''}
              {merB > 0 && merG > 0 ? ' · ' : ''}
              {merG > 0 ? `${merG} pqts gomita` : ''}
            </Text>
            <Text style={styles.mermaValorMoney}>Valor estimado (PVP): {formatMoney(merValorPreview)}</Text>
          </View>
        )}

        <Pressable
          style={[styles.btnMerma, merB === 0 && merG === 0 && styles.btnDisabled]}
          onPress={onRegisterMerma}
          disabled={merB === 0 && merG === 0}
        >
          <Text style={styles.btnMermaTxt}>Registrar merma</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgPrimary },
  scroll: { flex: 1, backgroundColor: colors.bgPrimary },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '800', color: colors.textPrimary },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginTop: 4, marginBottom: 18 },
  tCard: {
    backgroundColor: colors.bgCard,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: colors.borderLight,
  },
  tCardG: {},
  tCardSel: { borderColor: colors.brownieCaramel },
  tCardSelG: { borderColor: colors.gomitaRed },
  tHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  tHeadText: { flex: 1 },
  tIcon: { fontSize: 32 },
  tName: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  tBadge: {
    alignSelf: 'flex-start',
    marginTop: 4,
    backgroundColor: colors.brownieCream,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    fontSize: 11,
    fontWeight: '600',
    color: colors.brownieRich,
  },
  tBadgeG: { backgroundColor: '#ffeef2', color: colors.gomitaRed },
  tStats: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12 },
  tLab: { fontSize: 11, color: colors.textSecondary, textAlign: 'center' },
  tVal: { fontSize: 20, fontWeight: '700', textAlign: 'center', color: colors.textPrimary },
  qRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  qBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderMedium,
  },
  qBtnT: { fontSize: 24, fontWeight: '600', color: colors.textPrimary },
  qDisplay: {
    minWidth: 100,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.bgPrimary,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  qDisplayNum: { fontSize: 28, fontWeight: '800', color: colors.brownieRich },
  qDisplayHint: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  swRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  swLab: { flex: 1, fontSize: 13, color: colors.textSecondary, paddingRight: 8 },
  sum: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  sumR: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  sumTot: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    marginTop: 4,
  },
  sumL: { color: colors.textSecondary, fontSize: 14 },
  sumV: { fontWeight: '700', fontSize: 15, color: colors.textPrimary },
  btn: {
    marginTop: 16,
    backgroundColor: colors.brownieRich,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.45 },
  btnTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
  divider: {
    height: 1,
    backgroundColor: colors.borderMedium,
    marginVertical: 28,
    opacity: 0.6,
  },
  mermaTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },
  mermaSub: { fontSize: 12, color: colors.textSecondary, marginTop: 6, marginBottom: 16, lineHeight: 18 },
  mermaRow: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  mermaLab: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, marginBottom: 10 },
  merControls: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  merBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderMedium,
  },
  merBtnT: { fontSize: 20, fontWeight: '600' },
  merVal: { fontSize: 22, fontWeight: '800', minWidth: 36, textAlign: 'center', color: colors.textPrimary },
  mermaStock: { fontSize: 12, color: colors.textSecondary, marginTop: 8 },
  btnMerma: {
    marginTop: 12,
    backgroundColor: colors.warningOrange,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  btnMermaTxt: { color: '#fff', fontWeight: '700', fontSize: 15 },
  mermaValorBox: {
    backgroundColor: '#fff8e1',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.borderMedium,
  },
  mermaValorLab: { fontSize: 11, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase' },
  mermaValorDetail: { fontSize: 14, fontWeight: '600', color: colors.textPrimary, marginTop: 6 },
  mermaValorMoney: { fontSize: 16, fontWeight: '800', color: colors.brownieRich, marginTop: 8 },
});

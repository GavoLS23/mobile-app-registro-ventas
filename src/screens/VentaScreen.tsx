import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVentas } from '../context/VentasContext';
import { formatMoney } from '../utils/format';
import { colors } from '../theme';

export function VentaScreen() {
  const { cfg, stock, registrarVentaMultiple } = useVentas();
  const [brownie, setBrownie] = useState(0);
  const [gomita, setGomita] = useState(0);
  const [combo, setCombo] = useState(0);

  const subBrownie = brownie * cfg.precioB;
  const subGomita = gomita * cfg.precioG;
  const subCombo = combo * cfg.precioC;
  const total = subBrownie + subGomita + subCombo;

  const stockOk = useMemo(() => {
    if (brownie === 0 && gomita === 0 && combo === 0) return true;
    return (
      brownie <= stock.brownie && gomita <= stock.gomita && combo <= stock.brownie && combo <= stock.gomita
    );
  }, [brownie, gomita, combo, stock]);

  const showWarning = !stockOk && (brownie > 0 || gomita > 0 || combo > 0);

  const adj = (key: 'brownie' | 'gomita' | 'combo', d: number) => {
    const cur = key === 'brownie' ? brownie : key === 'gomita' ? gomita : combo;
    const n = Math.max(0, cur + d);
    if (key === 'brownie') setBrownie(n);
    else if (key === 'gomita') setGomita(n);
    else setCombo(n);
  };

  const onRegister = () => {
    registrarVentaMultiple({ brownie, gomita, combo });
    setBrownie(0);
    setGomita(0);
    setCombo(0);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>🛒 Venta múltiple</Text>

      <ProductRow
        icon="🍫"
        name="Brownie"
        price={formatMoney(cfg.precioB)}
        qty={brownie}
        setQty={setBrownie}
        sub={formatMoney(subBrownie)}
        stock={stock.brownie}
        onInc={() => adj('brownie', 1)}
        onDec={() => adj('brownie', -1)}
        tint={styles.tBrownie}
      />
      <ProductRow
        icon="🍬"
        name="Gomita"
        price={formatMoney(cfg.precioG)}
        qty={gomita}
        setQty={setGomita}
        sub={formatMoney(subGomita)}
        stock={stock.gomita}
        onInc={() => adj('gomita', 1)}
        onDec={() => adj('gomita', -1)}
        tint={styles.tGomita}
      />
      <ProductRow
        icon="🎁"
        name="Combo (1+1)"
        price={formatMoney(cfg.precioC)}
        qty={combo}
        setQty={setCombo}
        sub={formatMoney(subCombo)}
        stockLabel="Requiere ambos"
        onInc={() => adj('combo', 1)}
        onDec={() => adj('combo', -1)}
        tint={styles.tCombo}
      />

      <View style={styles.summary}>
        <Row label="Subtotal Brownies" value={formatMoney(subBrownie)} />
        <Row label="Subtotal Gomitas" value={formatMoney(subGomita)} />
        <Row label="Subtotal Combos" value={formatMoney(subCombo)} />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>💰 TOTAL</Text>
          <Text style={styles.totalVal}>{formatMoney(total)}</Text>
        </View>
        {showWarning && (
          <Text style={styles.warn}>⚠️ Stock insuficiente para realizar esta venta</Text>
        )}
      </View>

      <Pressable
        style={[styles.btn, (!stockOk || total === 0) && styles.btnDisabled]}
        onPress={onRegister}
        disabled={!stockOk || total === 0}
      >
        <Text style={styles.btnTxt}>✓ Registrar venta</Text>
      </Pressable>
    </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.sumRow}>
      <Text style={styles.sumLabel}>{label}</Text>
      <Text style={styles.sumVal}>{value}</Text>
    </View>
  );
}

function ProductRow(props: {
  icon: string;
  name: string;
  price: string;
  qty: number;
  setQty: (n: number) => void;
  sub: string;
  stock?: number;
  stockLabel?: string;
  onInc: () => void;
  onDec: () => void;
  tint: object;
}) {
  const {
    icon,
    name,
    price,
    qty,
    setQty,
    sub,
    stock,
    stockLabel,
    onInc,
    onDec,
    tint,
  } = props;
  return (
    <View style={[styles.card, tint]}>
      <View style={styles.rowHead}>
        <Text style={styles.pIcon}>{icon}</Text>
        <Text style={styles.pName}>{name}</Text>
        <Text style={styles.pPrice}>{price}</Text>
      </View>
      <View style={styles.controls}>
        <Pressable style={styles.qtyBtn} onPress={onDec}>
          <Text style={styles.qtyBtnTxt}>-</Text>
        </Pressable>
        <TextInput
          style={styles.qtyIn}
          keyboardType="number-pad"
          value={qty === 0 ? '' : String(qty)}
          placeholder="0"
          selectTextOnFocus={true}
          onChangeText={(t) => {
            const n = parseInt(t.replace(/\D/g, ''), 10) || 0;
            setQty(n > 999 ? 999 : n);
          }}
        />
        <Pressable style={styles.qtyBtn} onPress={onInc}>
          <Text style={styles.qtyBtnTxt}>+</Text>
        </Pressable>
        <Text style={styles.stockInfo}>
          {stockLabel ?? `📦 Stock: ${stock}`}
        </Text>
        <Text style={styles.sub}>{sub}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgPrimary },
  scroll: { flex: 1, backgroundColor: colors.bgPrimary },
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 16, color: colors.textPrimary },
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  tBrownie: { borderLeftWidth: 4, borderLeftColor: colors.brownieCaramel },
  tGomita: { borderLeftWidth: 4, borderLeftColor: colors.gomitaRed },
  tCombo: { borderLeftWidth: 4, borderLeftColor: colors.comboGreen },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  pIcon: { fontSize: 22 },
  pName: { flex: 1, fontWeight: '700', fontSize: 15, color: colors.textPrimary },
  pPrice: { fontWeight: '700', color: colors.brownieRich },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  qtyBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderMedium,
  },
  qtyBtnTxt: { fontSize: 20, fontWeight: '600' },
  qtyIn: {
    minWidth: 48,
    height: 40,
    borderWidth: 1,
    borderColor: colors.borderMedium,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    backgroundColor: colors.bgCard,
  },
  stockInfo: { flex: 1, fontSize: 12, color: colors.textSecondary },
  sub: { fontWeight: '700', color: colors.textPrimary, minWidth: 56, textAlign: 'right' },
  summary: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  sumLabel: { color: colors.textSecondary, fontSize: 13 },
  sumVal: { fontWeight: '600', fontSize: 13 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  totalLabel: { fontWeight: '800', fontSize: 15, color: colors.textPrimary },
  totalVal: { fontWeight: '800', fontSize: 18, color: colors.comboGreen },
  warn: {
    marginTop: 12,
    padding: 10,
    backgroundColor: '#fff0e0',
    borderRadius: 12,
    color: colors.warningOrange,
    fontSize: 13,
  },
  btn: {
    marginTop: 16,
    backgroundColor: colors.comboGreen,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.45 },
  btnTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
});

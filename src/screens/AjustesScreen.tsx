import { useEffect, useState, type ReactNode } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVentas } from '../context/VentasContext';
import { colors } from '../theme';
import type { Config } from '../types';

function num(s: string) {
  const n = parseInt(s.replace(/\D/g, ''), 10);
  return Number.isFinite(n) ? n : 0;
}

export function AjustesScreen() {
  const { cfg, guardarAjustes, exportarDatos, resetDatos } = useVentas();
  const [local, setLocal] = useState<Config>(cfg);

  useEffect(() => {
    setLocal(cfg);
  }, [cfg]);

  const patch = (partial: Partial<Config>) => setLocal((p) => ({ ...p, ...partial }));

  const onSave = async () => {
    if (local.bPiezas <= 0 || local.gPiezas <= 0) {
      Alert.alert('Error', 'Las piezas por tanda deben ser mayores a 0');
      return;
    }
    if (local.bCosto < 0 || local.gCosto < 0) {
      Alert.alert('Error', 'El costo no puede ser negativo');
      return;
    }
    await guardarAjustes(local);
  };

  const onReset = () => {
    Alert.alert(
      'Resetear',
      '¿Estás seguro? Esto eliminará TODOS los registros y restaurará la configuración por defecto.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Resetear', style: 'destructive', onPress: () => void resetDatos() },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>⚙️ Ajustes</Text>

      <Text style={styles.group}>💰 Precios de venta</Text>
      <View style={styles.card}>
        <SettingRow icon="🍫" title="Brownie" sub="Precio por pieza" prefix>
          <TextInput
            style={styles.in}
            keyboardType="number-pad"
            value={local.precioB === 0 ? '' : String(local.precioB)}
            placeholder="0"
            selectTextOnFocus={true}
            onChangeText={(t) => patch({ precioB: num(t) })}
          />
        </SettingRow>
        <SettingRow icon="🍬" title="Gomita" sub="Precio por paquete" prefix>
          <TextInput
            style={styles.in}
            keyboardType="number-pad"
            value={local.precioG === 0 ? '' : String(local.precioG)}
            placeholder="0"
            selectTextOnFocus={true}
            onChangeText={(t) => patch({ precioG: num(t) })}
          />
        </SettingRow>
        <SettingRow icon="🎁" title="Combo" sub="1 brownie + 1 gomita" prefix last>
          <TextInput
            style={styles.in}
            keyboardType="number-pad"
            value={local.precioC === 0 ? '' : String(local.precioC)}
            placeholder="0"
            selectTextOnFocus={true}
            onChangeText={(t) => patch({ precioC: num(t) })}
          />
        </SettingRow>
      </View>

      <Text style={styles.group}>🍫 Tanda de brownies</Text>
      <View style={styles.card}>
        <SettingRow icon="🧁" title="Piezas por tanda" sub="Unidades producidas">
          <TextInput
            style={styles.in}
            keyboardType="number-pad"
            value={local.bPiezas === 0 ? '' : String(local.bPiezas)}
            placeholder="0"
            selectTextOnFocus={true}
            onChangeText={(t) => patch({ bPiezas: num(t) })}
          />
        </SettingRow>
        <SettingRow icon="🛒" title="Costo ingredientes" sub="Por tanda completa" prefix last>
          <TextInput
            style={styles.in}
            keyboardType="number-pad"
            value={local.bCosto === 0 ? '' : String(local.bCosto)}
            placeholder="0"
            selectTextOnFocus={true}
            onChangeText={(t) => patch({ bCosto: num(t) })}
          />
        </SettingRow>
      </View>

      <Text style={styles.group}>🍬 Tanda de gomitas</Text>
      <View style={styles.card}>
        <SettingRow icon="🧃" title="Paquetes por tanda" sub="Unidades producidas">
          <TextInput
            style={styles.in}
            keyboardType="number-pad"
            value={local.gPiezas === 0 ? '' : String(local.gPiezas)}
            placeholder="0"
            selectTextOnFocus={true}
            onChangeText={(t) => patch({ gPiezas: num(t) })}
          />
        </SettingRow>
        <SettingRow icon="🛒" title="Costo ingredientes" sub="Por tanda completa" prefix last>
          <TextInput
            style={styles.in}
            keyboardType="number-pad"
            value={local.gCosto === 0 ? '' : String(local.gCosto)}
            placeholder="0"
            selectTextOnFocus={true}
            onChangeText={(t) => patch({ gCosto: num(t) })}
          />
        </SettingRow>
      </View>

      <Text style={styles.group}>📊 Stock mínimo</Text>
      <View style={styles.card}>
        <SettingRow icon="⚠️" title="Alerta stock bajo" sub="Umbral de advertencia" last>
          <TextInput
            style={styles.in}
            keyboardType="number-pad"
            value={local.stockMin === 0 ? '' : String(local.stockMin)}
            placeholder="0"
            selectTextOnFocus={true}
            onChangeText={(t) => patch({ stockMin: num(t) })}
          />
        </SettingRow>
      </View>

      <View style={styles.rowBtns}>
        <Pressable style={[styles.btn, styles.btnPri]} onPress={onSave}>
          <Text style={styles.btnTxt}>✓ Guardar</Text>
        </Pressable>
        <Pressable style={[styles.btn, styles.btnSec]} onPress={() => void exportarDatos()}>
          <Text style={styles.btnTxtDark}>📤 Exportar</Text>
        </Pressable>
      </View>
      <Pressable style={[styles.btn, styles.btnSec, { marginTop: 12 }]} onPress={onReset}>
        <Text style={styles.btnTxtDark}>🗑 Resetear datos</Text>
      </Pressable>
    </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({
  icon,
  title,
  sub,
  prefix,
  last,
  children,
}: {
  icon: string;
  title: string;
  sub: string;
  prefix?: boolean;
  last?: boolean;
  children: ReactNode;
}) {
  return (
    <View style={[styles.sRow, !last && styles.sRowBorder]}>
      <View style={[styles.sIco, { backgroundColor: '#f5ddb8' }]}>
        <Text style={{ fontSize: 20 }}>{icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.sTitle}>{title}</Text>
        <Text style={styles.sSub}>{sub}</Text>
      </View>
      {prefix && <Text style={styles.prefix}>$</Text>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgPrimary },
  scroll: { flex: 1, backgroundColor: colors.bgPrimary },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 16, color: colors.textPrimary },
  group: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.textSecondary,
    marginBottom: 10,
    marginTop: 8,
  },
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
    marginBottom: 8,
  },
  sRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  sRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  sIco: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  sSub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  prefix: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  in: {
    width: 88,
    padding: 10,
    borderWidth: 1.5,
    borderColor: colors.borderMedium,
    borderRadius: 14,
    textAlign: 'right',
    fontSize: 15,
    fontWeight: '600',
    backgroundColor: colors.bgPrimary,
  },
  rowBtns: { flexDirection: 'row', gap: 12, marginTop: 16 },
  btn: { flex: 1, paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  btnPri: { backgroundColor: colors.brownieRich, flex: 2 },
  btnSec: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.borderMedium,
  },
  btnTxt: { color: '#fff', fontWeight: '700', fontSize: 15 },
  btnTxtDark: { color: colors.textPrimary, fontWeight: '700', fontSize: 15 },
});

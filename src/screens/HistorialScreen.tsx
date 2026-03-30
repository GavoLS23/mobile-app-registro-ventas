import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVentas } from '../context/VentasContext';
import { colors } from '../theme';
import { formatDate, formatMoney, formatTandaCantidad } from '../utils/format';
import type { FiltroHistorial, Registro, RegistroMerma, RegistroTanda, RegistroVenta } from '../types';
import { RegistroDetailModal } from '../components/RegistroDetailModal';

function mermaValorRegistro(m: RegistroMerma, precioB: number, precioG: number): number {
  return m.valorEstimado ?? m.cantidad * (m.subtipo === 'brownie' ? precioB : precioG);
}

const FILTROS: { id: FiltroHistorial; label: string }[] = [
  { id: 'todo', label: 'Todo' },
  { id: 'brownie', label: '🍫' },
  { id: 'gomita', label: '🍬' },
  { id: 'combo', label: '🎁' },
  { id: 'tanda', label: '📦 Prod.' },
  { id: 'merma', label: '📉 Merma' },
];

export function HistorialScreen() {
  const { cfg, registros, filtroHistorial, setFiltroHistorial, eliminarRegistro } = useVentas();
  const [selectedRegistro, setSelectedRegistro] = useState<Registro | null>(null);

  const lista = useMemo(() => {
    let l: Registro[] = [...registros];
    if (filtroHistorial !== 'todo') {
      if (filtroHistorial === 'tanda') l = l.filter((r) => r.tipo === 'tanda');
      else if (filtroHistorial === 'merma') l = l.filter((r) => r.tipo === 'merma');
      else l = l.filter((r) => r.tipo === 'venta' && r.subtipo === filtroHistorial);
    }
    return l;
  }, [registros, filtroHistorial]);

  const onDelete = (id: number) => {
    Alert.alert(
      'Eliminar',
      '¿Eliminar este registro? Esto afectará el inventario.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => eliminarRegistro(id) },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>📋 Historial</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipsScroll}
      >
        {FILTROS.map((f) => (
          <Pressable
            key={f.id}
            style={[styles.chip, filtroHistorial === f.id && styles.chipActive]}
            onPress={() => setFiltroHistorial(f.id)}
          >
            <Text style={[styles.chipTxt, filtroHistorial === f.id && styles.chipTxtActive]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {lista.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📋</Text>
          <Text style={styles.emptyTxt}>
            No hay registros aún.{'\n'}¡Registra una venta o producción!
          </Text>
        </View>
      ) : (
        lista.map((r) => (
          <HistRow 
            key={r.id} 
            r={r} 
            cfg={cfg} 
            onDelete={() => onDelete(r.id)} 
            onPress={(reg) => setSelectedRegistro(reg)}
          />
        ))
      )}
    </ScrollView>

    <RegistroDetailModal 
      registro={selectedRegistro} 
      onClose={() => setSelectedRegistro(null)} 
      cfg={cfg}
    />
    </SafeAreaView>
  );
}

function HistRow({
  r,
  cfg,
  onDelete,
  onPress,
}: {
  r: Registro;
  cfg: any;
  onDelete: () => void;
  onPress: (r: Registro) => void;
}) {
  if (r.tipo === 'tanda') {
    const t = r as RegistroTanda;
    const lotes = formatTandaCantidad(t.cantidadTandas);
    const precioV = t.subtipo === 'brownie' ? cfg.precioB : cfg.precioG;
    const totalPiezas = t.piezas * (t.cantidadTandas || 1);
    const gananciaPotencial = totalPiezas * precioV - t.costo;
    const unit = t.subtipo === 'brownie' ? 'pzas/lote' : 'pqts/lote';
    return (
      <Pressable style={styles.row} onPress={() => onPress(t)}>
        <View style={[styles.ico, { backgroundColor: '#f5ddb8' }]}>
          <Text>{t.subtipo === 'brownie' ? '🍫' : '🍬'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.desc}>
            Producción {t.subtipo} · {lotes} lotes · {t.piezas} {unit}
            {t.mediaTanda ? ' (½)' : ''}
          </Text>
          <Text style={styles.date}>{formatDate(t.ts)}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.costo}>-{formatMoney(t.costo)}</Text>
          <Text style={styles.pot}>pot {formatMoney(gananciaPotencial)}</Text>
        </View>
        <Pressable onPress={onDelete} style={styles.del}>
          <Text>🗑</Text>
        </Pressable>
      </Pressable>
    );
  }

  if (r.tipo === 'merma') {
    const m = r as RegistroMerma;
    const unit = m.subtipo === 'brownie' ? 'piezas' : 'paquetes';
    const v = mermaValorRegistro(m, cfg.precioB, cfg.precioG);
    return (
      <Pressable style={styles.row} onPress={() => onPress(m)}>
        <View style={[styles.ico, { backgroundColor: '#fff3e0' }]}>
          <Text>{m.subtipo === 'brownie' ? '🍫' : '🍬'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.desc}>
            Merma · {m.cantidad} {unit} {m.subtipo}
          </Text>
          <Text style={styles.date}>{formatDate(m.ts)}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.mermaMoney}>{formatMoney(v)}</Text>
          <Text style={styles.mermaAmt}>−{m.cantidad} u.</Text>
        </View>
        <Pressable onPress={onDelete} style={styles.del}>
          <Text>🗑</Text>
        </Pressable>
      </Pressable>
    );
  }

  const v = r as RegistroVenta;
  const bg =
    v.subtipo === 'brownie' ? '#f5ddb8' : v.subtipo === 'gomita' ? '#ffeef2' : '#e8f5e9';
  const icons: Record<string, string> = { brownie: '🍫', gomita: '🍬', combo: '🎁' };
  return (
    <Pressable style={styles.row} onPress={() => onPress(v)}>
      <View style={[styles.ico, { backgroundColor: bg }]}>
        <Text>{icons[v.subtipo]}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.desc}>
          {v.cantidad}× {v.subtipo}
        </Text>
        <Text style={styles.date}>{formatDate(v.ts)}</Text>
      </View>
      <Text style={styles.ing}>+{formatMoney(v.total)}</Text>
      <Pressable onPress={onDelete} style={styles.del}>
        <Text>🗑</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgPrimary },
  scroll: { flex: 1, backgroundColor: colors.bgPrimary },
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 12, color: colors.textPrimary },
  chipsScroll: { marginBottom: 16, maxHeight: 44 },
  chips: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.borderMedium,
  },
  chipActive: { backgroundColor: colors.brownieRich, borderColor: colors.brownieRich },
  chipTxt: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  chipTxtActive: { color: '#fff' },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyEmoji: { fontSize: 48, marginBottom: 16 },
  emptyTxt: { textAlign: 'center', color: colors.textSecondary, lineHeight: 22 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 10,
  },
  ico: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  desc: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  date: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  costo: { fontSize: 14, fontWeight: '700', color: colors.gomitaRed },
  pot: { fontSize: 10, color: colors.comboGreen, fontWeight: '600' },
  ing: { fontSize: 14, fontWeight: '700', color: colors.comboGreen },
  mermaAmt: { fontSize: 11, fontWeight: '600', color: colors.textSecondary, marginTop: 2 },
  mermaMoney: { fontSize: 15, fontWeight: '800', color: colors.warningOrange },
  del: { padding: 8 },
});

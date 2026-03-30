import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cacheDirectory, writeAsStringAsync } from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import {
  CFG_DEFAULT,
  type Config,
  type FiltroHistorial,
  type Periodo,
  type Registro,
  type RegistroMerma,
  type RegistroTanda,
  type RegistroVenta,
} from '../types';
import { formatMoney, formatTandaCantidad } from '../utils/format';
import { calcularStockDesdeRegistros } from '../utils/stock';

const STORAGE_CFG = 'ventas_cfg';
const STORAGE_REG = 'ventas_app';

type VentasContextValue = {
  ready: boolean;
  cfg: Config;
  registros: Registro[];
  stock: { brownie: number; gomita: number };
  periodo: Periodo;
  setPeriodo: (p: Periodo) => void;
  filtroHistorial: FiltroHistorial;
  setFiltroHistorial: (f: FiltroHistorial) => void;
  toast: string | null;
  showToast: (msg: string, icon?: string) => void;
  saleInfo: { total: number; reinvest: number; profit: number } | null;
  setSaleInfo: (info: { total: number; reinvest: number; profit: number } | null) => void;
  guardarAjustes: (c: Config) => Promise<void>;
  registrarVentaMultiple: (q: { brownie: number; gomita: number; combo: number }) => void;
  registrarTandasMultiples: (payload: {
    cantidadesTandas: { brownie: number; gomita: number };
    mediaTanda: { brownie: boolean; gomita: boolean };
  }) => void;
  registrarMerma: (q: { brownie: number; gomita: number }) => void;
  eliminarRegistro: (id: number) => void;
  exportarDatos: () => Promise<void>;
  resetDatos: () => Promise<void>;
  filterByPeriod: (lista: Registro[]) => Registro[];
  resumenStats: ReturnType<typeof buildResumenStats>;
};

function buildResumenStats(registros: Registro[], periodo: Periodo, cfg: Config) {
  const filtrados = filterByPeriodList(registros, periodo);
  const ventas = filtrados.filter((r) => r.tipo === 'venta') as RegistroVenta[];
  const tandas = filtrados.filter((r) => r.tipo === 'tanda') as RegistroTanda[];
  const mermas = filtrados.filter((r) => r.tipo === 'merma') as RegistroMerma[];

  let ingresos = 0;
  let costos = 0;
  let reinversionVentas = 0;
  let gananciaVentas = 0;

  let cntB = 0,
    cntG = 0,
    cntC = 0;
  let ingB = 0,
    ingG = 0,
    ingC = 0;

  const curCostPerB = cfg.bPiezas > 0 ? cfg.bCosto / cfg.bPiezas : 0;
  const curCostPerG = cfg.gPiezas > 0 ? cfg.gCosto / cfg.gPiezas : 0;

  ventas.forEach((r) => {
    ingresos += r.total;

    let unitCost = r.costoUnitarioH;
    if (unitCost === undefined) {
      if (r.subtipo === 'brownie') unitCost = curCostPerB;
      else if (r.subtipo === 'gomita') unitCost = curCostPerG;
      else if (r.subtipo === 'combo') unitCost = curCostPerB + curCostPerG;
      else unitCost = 0;
    }

    const costOfSale = r.cantidad * unitCost;
    reinversionVentas += costOfSale;
    gananciaVentas += r.total - costOfSale;

    if (r.subtipo === 'brownie') {
      cntB += r.cantidad;
      ingB += r.total;
    }
    if (r.subtipo === 'gomita') {
      cntG += r.cantidad;
      ingG += r.total;
    }
    if (r.subtipo === 'combo') {
      cntC += r.cantidad;
      ingC += r.total;
    }
  });

  tandas.forEach((r) => {
    costos += r.costo;
  });

  const ganancia = ingresos - costos;
  const margenPct = ingresos > 0 ? Math.round((ganancia / ingresos) * 100) : 0;

  const tB = tandas.filter((r) => r.subtipo === 'brownie');
  const tG = tandas.filter((r) => r.subtipo === 'gomita');

  const piezasTanda = (r: RegistroTanda) => {
    const p = r.mediaTanda ? r.piezasOriginal / 2 : r.piezas;
    return p * (r.cantidadTandas ?? 1);
  };

  const pzB = tB.reduce((a, r) => a + piezasTanda(r), 0);
  const pzG = tG.reduce((a, r) => a + piezasTanda(r), 0);
  const cB = tB.reduce((a, r) => a + r.costo, 0);
  const cG = tG.reduce((a, r) => a + r.costo, 0);

  const merB = mermas.filter((m) => m.subtipo === 'brownie').reduce((a, m) => a + m.cantidad, 0);
  const merG = mermas.filter((m) => m.subtipo === 'gomita').reduce((a, m) => a + m.cantidad, 0);
  const merValor = mermas.reduce((a, m) => {
    const v =
      m.valorEstimado ??
      m.cantidad * (m.subtipo === 'brownie' ? cfg.precioB : cfg.precioG);
    return a + v;
  }, 0);

  return {
    filtrados,
    ventas,
    tandas,
    mermas,
    ingresos,
    costos,
    ganancia,
    reinversionVentas,
    gananciaVentas,
    margenPct,
    cntB,
    cntG,
    cntC,
    ingB,
    ingG,
    ingC,
    tBLen: tB.length,
    tGLen: tG.length,
    pzB,
    pzG,
    cB,
    cG,
    merB,
    merG,
    merValor,
    mermaLen: mermas.length,
    cfg,
  };
}

function filterByPeriodList(lista: Registro[], periodoActual: Periodo): Registro[] {
  const ahora = new Date();
  return lista.filter((r) => {
    const d = new Date(r.ts);
    if (periodoActual === 'hoy') return d.toDateString() === ahora.toDateString();
    if (periodoActual === 'semana') {
      const inicioSemana = new Date(ahora);
      inicioSemana.setDate(ahora.getDate() - ahora.getDay() + (ahora.getDay() === 0 ? -6 : 1));
      inicioSemana.setHours(0, 0, 0, 0);
      return d >= inicioSemana;
    }
    if (periodoActual === 'mes')
      return d.getMonth() === ahora.getMonth() && d.getFullYear() === ahora.getFullYear();
    return true;
  });
}

const VentasContext = createContext<VentasContextValue | null>(null);

export function VentasProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cfg, setCfg] = useState<Config>({ ...CFG_DEFAULT });
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [periodo, setPeriodo] = useState<Periodo>('hoy');
  const [filtroHistorial, setFiltroHistorial] = useState<FiltroHistorial>('todo');
  const [toast, setToast] = useState<string | null>(null);
  const [saleInfo, setSaleInfo] = useState<{ total: number; reinvest: number; profit: number } | null>(null);

  const stock = useMemo(() => calcularStockDesdeRegistros(registros), [registros]);

  const showToast = useCallback((msg: string, icon = '✅') => {
    setToast(`${icon} ${msg}`);
    setTimeout(() => setToast(null), 2500);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const rawCfg = await AsyncStorage.getItem(STORAGE_CFG);
        if (rawCfg) setCfg({ ...CFG_DEFAULT, ...JSON.parse(rawCfg) });
        const rawReg = await AsyncStorage.getItem(STORAGE_REG);
        if (rawReg) setRegistros(JSON.parse(rawReg));
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persistCfg = useCallback(async (c: Config) => {
    await AsyncStorage.setItem(STORAGE_CFG, JSON.stringify(c));
  }, []);

  const persistReg = useCallback(async (r: Registro[]) => {
    await AsyncStorage.setItem(STORAGE_REG, JSON.stringify(r));
  }, []);

  const guardarAjustes = useCallback(
    async (c: Config) => {
      setCfg(c);
      await persistCfg(c);
      showToast('Ajustes guardados', '✅');
    },
    [persistCfg, showToast],
  );

  const filterByPeriod = useCallback(
    (lista: Registro[]) => filterByPeriodList(lista, periodo),
    [periodo],
  );

  const resumenStats = useMemo(
    () => buildResumenStats(registros, periodo, cfg),
    [registros, periodo, cfg],
  );

  const registrarVentaMultiple = useCallback(
    (cantidadesVenta: { brownie: number; gomita: number; combo: number }) => {
      const ventas: RegistroVenta[] = [];
      const { brownie, gomita, combo } = cantidadesVenta;

      const costPerB = cfg.bPiezas > 0 ? cfg.bCosto / cfg.bPiezas : 0;
      const costPerG = cfg.gPiezas > 0 ? cfg.gCosto / cfg.gPiezas : 0;

      if (brownie > 0) {
        ventas.push({
          id: Date.now() + Math.random(),
          ts: Date.now(),
          tipo: 'venta',
          subtipo: 'brownie',
          cantidad: brownie,
          precio: cfg.precioB,
          total: brownie * cfg.precioB,
          costoUnitarioH: costPerB,
        });
      }
      if (gomita > 0) {
        ventas.push({
          id: Date.now() + Math.random() + 1,
          ts: Date.now(),
          tipo: 'venta',
          subtipo: 'gomita',
          cantidad: gomita,
          precio: cfg.precioG,
          total: gomita * cfg.precioG,
          costoUnitarioH: costPerG,
        });
      }
      if (combo > 0) {
        ventas.push({
          id: Date.now() + Math.random() + 2,
          ts: Date.now(),
          tipo: 'venta',
          subtipo: 'combo',
          cantidad: combo,
          precio: cfg.precioC,
          total: combo * cfg.precioC,
          costoUnitarioH: costPerB + costPerG,
        });
      }

      if (ventas.length === 0) {
        showToast('Ingresa al menos una cantidad mayor a 0', '⚠️');
        return;
      }

      const stockNecesario = {
        brownie: brownie + combo,
        gomita: gomita + combo,
      };
      const cur = calcularStockDesdeRegistros(registros);
      if (stockNecesario.brownie > cur.brownie || stockNecesario.gomita > cur.gomita) {
        showToast('Stock insuficiente para realizar la venta', '⚠️');
        return;
      }

      const next = [...ventas, ...registros];
      setRegistros(next);
      persistReg(next);
      const parts: string[] = [];
      if (brownie > 0) parts.push(`${brownie}🍫`);
      if (gomita > 0) parts.push(`${gomita}🍬`);
      if (combo > 0) parts.push(`${combo}🎁`);
      showToast(`Venta registrada: ${parts.join(' + ')}`, '✅');

      // Popup de reinversión vs ganancia
      const totalSale = brownie * cfg.precioB + gomita * cfg.precioG + combo * cfg.precioC;
      const totalReinvest = (brownie + combo) * costPerB + (gomita + combo) * costPerG;
      const totalProfit = totalSale - totalReinvest;

      setSaleInfo({
        total: totalSale,
        reinvest: totalReinvest,
        profit: totalProfit,
      });
    },
    [cfg, registros, persistReg, showToast],
  );

  const registrarTandasMultiples = useCallback(
    (payload: {
      cantidadesTandas: { brownie: number; gomita: number };
      mediaTanda: { brownie: boolean; gomita: boolean };
    }) => {
      const { cantidadesTandas, mediaTanda } = payload;
      const aRegistrar: RegistroTanda[] = [];
      const registradas: string[] = [];

      if (cantidadesTandas.brownie > 0) {
        const esMedia = mediaTanda.brownie;
        const piezasBase = cfg.bPiezas;
        const piezasFinal = esMedia ? piezasBase / 2 : piezasBase;
        const costoFinal = esMedia ? cfg.bCosto / 2 : cfg.bCosto;
        aRegistrar.push({
          id: Date.now() + Math.random(),
          ts: Date.now(),
          tipo: 'tanda',
          subtipo: 'brownie',
          piezas: piezasFinal,
          piezasOriginal: piezasBase,
          costo: costoFinal * cantidadesTandas.brownie,
          cantidadTandas: cantidadesTandas.brownie,
          mediaTanda: esMedia,
          precioVentaH: cfg.precioB,
        });
        registradas.push(`${formatTandaCantidad(cantidadesTandas.brownie)} 🍫 Brownie`);
      }

      if (cantidadesTandas.gomita > 0) {
        const esMedia = mediaTanda.gomita;
        const piezasBase = cfg.gPiezas;
        const piezasFinal = esMedia ? piezasBase / 2 : piezasBase;
        const costoFinal = esMedia ? cfg.gCosto / 2 : cfg.gCosto;
        aRegistrar.push({
          id: Date.now() + Math.random() + 1,
          ts: Date.now(),
          tipo: 'tanda',
          subtipo: 'gomita',
          piezas: piezasFinal,
          piezasOriginal: piezasBase,
          costo: costoFinal * cantidadesTandas.gomita,
          cantidadTandas: cantidadesTandas.gomita,
          mediaTanda: esMedia,
          precioVentaH: cfg.precioG,
        });
        registradas.push(`${formatTandaCantidad(cantidadesTandas.gomita)} 🍬 Gomita`);
      }

      if (aRegistrar.length === 0) {
        showToast('Selecciona al menos un lote de producción', '⚠️');
        return;
      }

      const next = [...aRegistrar, ...registros];
      setRegistros(next);
      persistReg(next);
      showToast(`Producción registrada: ${registradas.join(' + ')}`, '✅');
    },
    [cfg, registros, persistReg, showToast],
  );

  const registrarMerma = useCallback(
    (q: { brownie: number; gomita: number }) => {
      const { brownie, gomita } = q;
      if (brownie <= 0 && gomita <= 0) {
        showToast('Indica piezas o paquetes de merma', '⚠️');
        return;
      }
      const cur = calcularStockDesdeRegistros(registros);
      if (brownie > cur.brownie || gomita > cur.gomita) {
        showToast('No hay stock suficiente para registrar esa merma', '⚠️');
        return;
      }
      const costPerB = cfg.bPiezas > 0 ? cfg.bCosto / cfg.bPiezas : 0;
      const costPerG = cfg.gPiezas > 0 ? cfg.gCosto / cfg.gPiezas : 0;

      const nuevos: RegistroMerma[] = [];
      let valorTotal = 0;
      if (brownie > 0) {
        const v = brownie * cfg.precioB;
        valorTotal += v;
        nuevos.push({
          id: Date.now() + Math.random(),
          ts: Date.now(),
          tipo: 'merma',
          subtipo: 'brownie',
          cantidad: brownie,
          valorEstimado: v,
          costoUnitarioH: costPerB,
        });
      }
      if (gomita > 0) {
        const v = gomita * cfg.precioG;
        valorTotal += v;
        nuevos.push({
          id: Date.now() + Math.random() + 1,
          ts: Date.now(),
          tipo: 'merma',
          subtipo: 'gomita',
          cantidad: gomita,
          valorEstimado: v,
          costoUnitarioH: costPerG,
        });
      }
      const next = [...nuevos, ...registros];
      setRegistros(next);
      persistReg(next);
      const parts: string[] = [];
      if (brownie > 0) parts.push(`${brownie}🍫`);
      if (gomita > 0) parts.push(`${gomita}🍬`);
      showToast(`Merma: ${parts.join(' + ')} · ${formatMoney(valorTotal)}`, '📉');
    },
    [cfg, registros, persistReg, showToast],
  );

  const eliminarRegistro = useCallback(
    (id: number) => {
      const next = registros.filter((r) => r.id !== id);
      setRegistros(next);
      persistReg(next);
      showToast('Registro eliminado', '🗑');
    },
    [registros, persistReg, showToast],
  );

  const exportarDatos = useCallback(async () => {
    const data = {
      config: cfg,
      registros,
      stock,
      exportDate: new Date().toISOString(),
    };
    const json = JSON.stringify(data, null, 2);
    const name = `ventas_backup_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;
    const dir = cacheDirectory;
    if (!dir) {
      showToast('No se pudo acceder al almacenamiento', '⚠️');
      return;
    }
    const path = `${dir}${name}`;
    await writeAsStringAsync(path, json);
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(path, { mimeType: 'application/json', dialogTitle: 'Exportar respaldo' });
    }
    showToast('Datos exportados', '📤');
  }, [cfg, registros, stock, showToast]);

  const resetDatos = useCallback(async () => {
    const fresh = { ...CFG_DEFAULT };
    setCfg(fresh);
    setRegistros([]);
    await persistCfg(fresh);
    await persistReg([]);
    showToast('Datos reseteados', '🔄');
  }, [persistCfg, persistReg, showToast]);

  const value = useMemo<VentasContextValue>(
    () => ({
      ready,
      cfg,
      registros,
      stock,
      periodo,
      setPeriodo,
      filtroHistorial,
      setFiltroHistorial,
      toast,
      showToast,
      saleInfo,
      setSaleInfo,
      guardarAjustes,
      registrarVentaMultiple,
      registrarTandasMultiples,
      registrarMerma,
      eliminarRegistro,
      exportarDatos,
      resetDatos,
      filterByPeriod,
      resumenStats,
    }),
    [
      ready,
      cfg,
      registros,
      stock,
      periodo,
      filtroHistorial,
      toast,
      showToast,
      saleInfo,
      setSaleInfo,
      guardarAjustes,
      registrarVentaMultiple,
      registrarTandasMultiples,
      registrarMerma,
      eliminarRegistro,
      exportarDatos,
      resetDatos,
      filterByPeriod,
      resumenStats,
    ],
  );

  return <VentasContext.Provider value={value}>{children}</VentasContext.Provider>;
}

export function useVentas() {
  const ctx = useContext(VentasContext);
  if (!ctx) throw new Error('useVentas dentro de VentasProvider');
  return ctx;
}

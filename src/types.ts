export const CFG_DEFAULT = {
  precioB: 75,
  precioG: 85,
  precioC: 150,
  bPiezas: 8,
  bCosto: 304,
  gPiezas: 11,
  gCosto: 35,
  stockMin: 10,
} as const;

export type Config = {
  precioB: number;
  precioG: number;
  precioC: number;
  bPiezas: number;
  bCosto: number;
  gPiezas: number;
  gCosto: number;
  stockMin: number;
};

export interface RegistroVenta {
  id: number;
  ts: number;
  tipo: 'venta';
  subtipo: 'brownie' | 'gomita' | 'combo';
  cantidad: number;
  precio: number;
  total: number;
  /** Costo de producción por unidad al momento de la venta para cálculo de ganancia real. */
  costoUnitarioH?: number; 
}

export interface RegistroTanda {
  id: number;
  ts: number;
  tipo: 'tanda';
  subtipo: 'brownie' | 'gomita';
  piezas: number;
  piezasOriginal: number;
  costo: number;
  cantidadTandas: number;
  mediaTanda: boolean;
  /** Precio de venta unitario al momento de la producción para cálculo de ingreso potencial histórico. */
  precioVentaH?: number;
}

/** Pérdida / muestra / producto no vendible: resta stock sin ingreso. */
export interface RegistroMerma {
  id: number;
  ts: number;
  tipo: 'merma';
  subtipo: 'brownie' | 'gomita';
  cantidad: number;
  /** Valor a precio de venta al momento del registro (PVP × cantidad). */
  valorEstimado?: number;
  /** Costo de producción por unidad al momento del registro. */
  costoUnitarioH?: number;
}

export type Registro = RegistroVenta | RegistroTanda | RegistroMerma;

export type Periodo = 'hoy' | 'semana' | 'mes' | 'todo';
export type FiltroHistorial = 'todo' | 'brownie' | 'gomita' | 'combo' | 'tanda' | 'merma';

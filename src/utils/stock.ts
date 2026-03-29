import type { Registro, RegistroTanda } from '../types';

/** Stock derivado de registros. Incluye cantidadTandas en tandas (piezas por tanda × tandas). */
export function calcularStockDesdeRegistros(registros: Registro[]) {
  let brownie = 0;
  let gomita = 0;
  for (const r of registros) {
    if (r.tipo === 'tanda') {
      const t = r as RegistroTanda;
      const piezasUnTanda = t.mediaTanda ? t.piezasOriginal / 2 : t.piezas;
      const mult = t.cantidadTandas ?? 1;
      const totalPiezas = piezasUnTanda * mult;
      if (t.subtipo === 'brownie') brownie += totalPiezas;
      else if (t.subtipo === 'gomita') gomita += totalPiezas;
    } else if (r.tipo === 'venta') {
      if (r.subtipo === 'brownie') brownie -= r.cantidad;
      else if (r.subtipo === 'gomita') gomita -= r.cantidad;
      else if (r.subtipo === 'combo') {
        brownie -= r.cantidad;
        gomita -= r.cantidad;
      }
    } else if (r.tipo === 'merma') {
      if (r.subtipo === 'brownie') brownie -= r.cantidad;
      else if (r.subtipo === 'gomita') gomita -= r.cantidad;
    }
  }
  return { brownie: Math.max(0, brownie), gomita: Math.max(0, gomita) };
}

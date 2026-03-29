export function formatMoney(n: number): string {
  return '$' + n.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export function formatDate(ts: number): string {
  const d = new Date(ts);
  return (
    d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' }) +
    ' ' +
    d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
  );
}

/** Muestra cantidades de tanda sin "0.5": ½, 1, 1½, 2… */
export function formatTandaCantidad(n: number): string {
  const halves = Math.round(n * 2);
  if (halves === 0) return '0';
  const whole = Math.floor(halves / 2);
  const half = halves % 2 === 1;
  if (whole === 0) return '½';
  return half ? `${whole}½` : String(whole);
}

export function formatPrice(price) {
  return `${new Intl.NumberFormat('ru-RU').format(Math.round(Number(price) || 0))} сум`;
}

export function formatPrice(price, isPriceFrom) {
  const priceString = price.toLocaleString("ru-RU");
  return isPriceFrom ? `от ${priceString} р` : `${priceString} р`;
}

export const formatPrice = (amount: number | string): string =>
  `$${Number(amount).toLocaleString("en-US")}`;

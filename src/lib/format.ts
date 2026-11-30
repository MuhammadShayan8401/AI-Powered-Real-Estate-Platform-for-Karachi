export const formatPkr = (n: number): string => "PKR " + Math.round(n).toLocaleString("en-PK");
export const formatMoney = (n: number): string => {
  if (n >= 1e7) return `PKR ${(n / 1e7).toFixed(2)} crore`;
  if (n >= 1e5) return `PKR ${(n / 1e5).toFixed(1)} lakh`;
  return formatPkr(n);
};
export const formatPct = (n: number, digits = 1): string => `${n.toFixed(digits)}%`;
export const isEmail = (v: string): boolean => /^\S+@\S+\.\S+$/.test(v.trim());

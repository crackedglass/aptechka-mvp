export function iso(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export const dateObj = (s: string) => new Date(s + "T12:00:00");
export function addDays(s: string, n: number) {
  const d = dateObj(s);
  d.setDate(d.getDate() + n);
  return iso(d);
}
export const diffDays = (a: string, b: string) =>
  Math.round((+dateObj(b) - +dateObj(a)) / 86400000);
export const fmt = (s: string) =>
  dateObj(s).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });

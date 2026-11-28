export function probe(): void {
  try {
    JSON.parse("x");
  } catch {}
}

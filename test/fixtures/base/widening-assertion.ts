export function isNull(text: string): boolean {
  return (JSON.parse(text) as unknown) === null;
}

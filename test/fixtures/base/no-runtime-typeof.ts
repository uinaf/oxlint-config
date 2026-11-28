export function isText(input: string | number): boolean {
  if (typeof input === "string") {
    return true;
  }

  return false;
}

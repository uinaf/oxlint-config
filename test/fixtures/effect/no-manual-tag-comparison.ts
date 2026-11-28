interface Missing {
  _tag: "NotFound";
}

export function recover(error: Missing): boolean {
  return error._tag === "NotFound";
}

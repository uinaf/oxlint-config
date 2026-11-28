export const increment = (bytes: Uint8Array): Array<number> => [...bytes.map((byte) => byte + 1)];

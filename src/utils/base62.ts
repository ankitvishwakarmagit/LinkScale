const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function encodeBase62(id: bigint): string {
  if (id < 0n) {
    throw new Error("ID must be non-negative");
  }

  if (id === 0n) return "0";

  let code = "";

  while (id > 0n) {
    const remainder = Number(id % 62n);
    code = ALPHABET[remainder] + code;
    id = id / 62n;
  }

  return code;
}
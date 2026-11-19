export function add(a: number, b: number) {
  return a + b;
}

export function isExpired(expiresAt: number, now = Date.now()) {
  return now >= expiresAt;
}

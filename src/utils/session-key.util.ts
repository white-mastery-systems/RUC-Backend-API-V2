export function generateSessionKey(): string {
  return new Date().valueOf().toString();
}

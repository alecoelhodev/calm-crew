/** Returns a new random UUID v4, the client-generated id every record is stored and synced under. */
export function newId(): string {
  return crypto.randomUUID();
}

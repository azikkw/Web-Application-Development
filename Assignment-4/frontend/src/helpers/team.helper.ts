/** Two letters for the round team badge: "Real Madrid" → "RE". */
export function teamInitials(name: string): string {
  return name.trim().slice(0, 2).toUpperCase();
}

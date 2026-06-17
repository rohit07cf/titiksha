// Tiny class-name joiner — keeps component markup readable without a dependency.
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

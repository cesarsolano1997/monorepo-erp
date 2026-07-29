// Deja solo dígitos. Lo usa TextField en mode="numeric" para limitar la
// escritura sin recurrir a type="number" (que ignora maxLength y trae
// spinners). Comprobación: packages/ui/src/utils/digitsOnly.check.ts
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

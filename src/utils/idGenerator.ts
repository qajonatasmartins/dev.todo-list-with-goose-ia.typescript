/**
 * Gera um ID único simples para os Todos
 */
export function generateId(): string {
  return `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Valida se um ID tem o formato esperado
 */
export function isValidId(id: string): boolean {
  return /^todo_\d+_[a-z0-9]+$/.test(id);
}
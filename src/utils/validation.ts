import { CreateTodoDto, UpdateTodoDto, Priority } from '../models';

/**
 * Valida os dados para criação de um novo Todo
 */
export function validateCreateTodo(data: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
    errors.push('Título é obrigatório e deve ser uma string não vazia');
  }

  if (data.title && data.title.length > 200) {
    errors.push('Título não pode ter mais de 200 caracteres');
  }

  if (data.description && typeof data.description !== 'string') {
    errors.push('Descrição deve ser uma string');
  }

  if (data.description && data.description.length > 1000) {
    errors.push('Descrição não pode ter mais de 1000 caracteres');
  }

  if (data.priority && !Object.values(Priority).includes(data.priority)) {
    errors.push('Prioridade deve ser: low, medium ou high');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Valida os dados para atualização de um Todo
 */
export function validateUpdateTodo(data: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (data.title !== undefined) {
    if (typeof data.title !== 'string' || data.title.trim().length === 0) {
      errors.push('Título deve ser uma string não vazia');
    }
    if (data.title.length > 200) {
      errors.push('Título não pode ter mais de 200 caracteres');
    }
  }

  if (data.description !== undefined && typeof data.description !== 'string') {
    errors.push('Descrição deve ser uma string');
  }

  if (data.description && data.description.length > 1000) {
    errors.push('Descrição não pode ter mais de 1000 caracteres');
  }

  if (data.completed !== undefined && typeof data.completed !== 'boolean') {
    errors.push('Completed deve ser um valor booleano');
  }

  if (data.priority !== undefined && !Object.values(Priority).includes(data.priority)) {
    errors.push('Prioridade deve ser: low, medium ou high');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}
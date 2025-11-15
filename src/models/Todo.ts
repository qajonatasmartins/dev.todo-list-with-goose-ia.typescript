/**
 * Interface que define a estrutura de um Todo item
 */
export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
  priority: Priority;
  category?: string;
  dueDate?: Date | null;
  tags?: string[];
}

/**
 * Enum para definir as prioridades de um Todo
 */
export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

/**
 * Interface para criação de um novo Todo (sem campos gerados automaticamente)
 */
export interface CreateTodoDto {
  title: string;
  description?: string;
  priority?: Priority;
  category?: string;
  dueDate?: Date | null;
  tags?: string[];
}

/**
 * Interface para atualização de um Todo
 */
export interface UpdateTodoDto {
  title?: string;
  description?: string;
  completed?: boolean;
  priority?: Priority;
  category?: string;
  dueDate?: Date | null;
  tags?: string[];
}

/**
 * Interface para filtros de busca de Todos
 */
export interface TodoFilters {
  completed?: boolean;
  priority?: Priority;
  category?: string;
  search?: string;
  dueDate?: {
    from?: Date;
    to?: Date;
  };
  tags?: string[];
}

/**
 * Interface para opções de paginação
 */
export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: 'title' | 'createdAt' | 'updatedAt' | 'priority' | 'dueDate';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Interface para resposta paginada
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
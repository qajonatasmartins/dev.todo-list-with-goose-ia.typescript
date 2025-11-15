import { v4 as uuidv4 } from 'uuid';
import { Todo, CreateTodoDto, UpdateTodoDto, TodoFilters, Priority, PaginationOptions, PaginatedResponse } from '../models';

/**
 * Serviço responsável por gerenciar operações de Todo
 * Usando armazenamento em memória para simplicidade
 */
export class TodoService {
  private todos: Map<string, Todo> = new Map();

  /**
   * Cria um novo Todo
   */
  async create(createTodoDto: CreateTodoDto): Promise<Todo> {
    const now = new Date();
    const todo: Todo = {
      id: uuidv4(),
      title: createTodoDto.title.trim(),
      description: createTodoDto.description?.trim(),
      completed: false,
      createdAt: now,
      updatedAt: now,
      priority: createTodoDto.priority || Priority.MEDIUM,
      category: createTodoDto.category,
      dueDate: createTodoDto.dueDate,
      tags: createTodoDto.tags || []
    };

    this.todos.set(todo.id, todo);
    return todo;
  }

  /**
   * Busca todos os Todos com filtros e paginação
   */
  async findAll(
    filters: TodoFilters = {}, 
    pagination: PaginationOptions = {}
  ): Promise<PaginatedResponse<Todo>> {
    let todos = this.applyFilters(Array.from(this.todos.values()), filters);
    
    // Aplicar ordenação
    todos = this.applySorting(todos, pagination);
    
    // Aplicar paginação
    const page = pagination.page || 1;
    const limit = pagination.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedData = todos.slice(startIndex, endIndex);
    const total = todos.length;
    const totalPages = Math.ceil(total / limit);
    
    return {
      data: paginatedData,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    };
  }

  /**
   * Busca todos os Todos sem paginação (método legado)
   */
  async findAllSimple(filters?: TodoFilters): Promise<Todo[]> {
    const result = await this.findAll(filters, { limit: 1000 });
    return result.data;
  }

  /**
   * Busca um Todo por ID
   */
  async findById(id: string): Promise<Todo | null> {
    return this.todos.get(id) || null;
  }

  /**
   * Atualiza um Todo existente
   */
  async update(id: string, updateTodoDto: UpdateTodoDto): Promise<Todo | null> {
    const existingTodo = this.todos.get(id);
    
    if (!existingTodo) {
      return null;
    }

    const updatedTodo: Todo = {
      ...existingTodo,
      ...updateTodoDto,
      updatedAt: new Date()
    };

    // Garante que campos obrigatórios sejam mantidos
    if (updateTodoDto.title !== undefined) {
      updatedTodo.title = updateTodoDto.title.trim();
    }
    
    if (updateTodoDto.description !== undefined) {
      updatedTodo.description = updateTodoDto.description?.trim();
    }

    this.todos.set(id, updatedTodo);
    return updatedTodo;
  }

  /**
   * Remove um Todo
   */
  async delete(id: string): Promise<boolean> {
    return this.todos.delete(id);
  }

  /**
   * Marca um Todo como completo/incompleto
   */
  async toggleComplete(id: string): Promise<Todo | null> {
    const todo = this.todos.get(id);
    
    if (!todo) {
      return null;
    }

    const updatedTodo: Todo = {
      ...todo,
      completed: !todo.completed,
      updatedAt: new Date()
    };

    this.todos.set(id, updatedTodo);
    return updatedTodo;
  }

  /**
   * Remove todos os todos completados
   */
  async clearCompleted(): Promise<number> {
    const todos = Array.from(this.todos.values());
    const completedTodos = todos.filter(todo => todo.completed);
    
    completedTodos.forEach(todo => {
      this.todos.delete(todo.id);
    });
    
    return completedTodos.length;
  }

  /**
   * Retorna estatísticas dos Todos
   */
  async getStats(): Promise<{
    total: number;
    completed: number;
    pending: number;
    byPriority: Record<Priority, number>;
    categories: { name: string; count: number }[];
  }> {
    const todos = Array.from(this.todos.values());
    
    const categories = [...new Set(todos
      .filter(t => t.category)
      .map(t => t.category!))]
      .map(category => ({
        name: category,
        count: todos.filter(t => t.category === category).length
      }));
    
    return {
      total: todos.length,
      completed: todos.filter(todo => todo.completed).length,
      pending: todos.filter(todo => !todo.completed).length,
      byPriority: {
        [Priority.LOW]: todos.filter(todo => todo.priority === Priority.LOW).length,
        [Priority.MEDIUM]: todos.filter(todo => todo.priority === Priority.MEDIUM).length,
        [Priority.HIGH]: todos.filter(todo => todo.priority === Priority.HIGH).length,
        [Priority.URGENT]: todos.filter(todo => todo.priority === Priority.URGENT).length
      },
      categories
    };
  }

  /**
   * Aplica filtros aos todos
   */
  private applyFilters(todos: Todo[], filters: TodoFilters): Todo[] {
    return todos.filter(todo => {
      // Filtro por status de conclusão
      if (filters.completed !== undefined && todo.completed !== filters.completed) {
        return false;
      }

      // Filtro por prioridade
      if (filters.priority && todo.priority !== filters.priority) {
        return false;
      }

      // Filtro por categoria
      if (filters.category && todo.category !== filters.category) {
        return false;
      }

      // Filtro por busca textual
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesTitle = todo.title.toLowerCase().includes(searchLower);
        const matchesDescription = todo.description?.toLowerCase().includes(searchLower);
        
        if (!matchesTitle && !matchesDescription) {
          return false;
        }
      }

      // Filtro por data de vencimento
      if (filters.dueDate) {
        if (!todo.dueDate) return false;
        
        if (filters.dueDate.from && todo.dueDate < filters.dueDate.from) {
          return false;
        }
        
        if (filters.dueDate.to && todo.dueDate > filters.dueDate.to) {
          return false;
        }
      }

      // Filtro por tags
      if (filters.tags && filters.tags.length > 0) {
        const todoTags = todo.tags || [];
        const hasMatchingTag = filters.tags.some(tag => todoTags.includes(tag));
        
        if (!hasMatchingTag) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Aplica ordenação aos todos
   */
  private applySorting(todos: Todo[], pagination: PaginationOptions): Todo[] {
    const { sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    
    return [...todos].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'createdAt':
          comparison = a.createdAt.getTime() - b.createdAt.getTime();
          break;
        case 'updatedAt':
          comparison = a.updatedAt.getTime() - b.updatedAt.getTime();
          break;
        case 'priority':
          const priorityOrder = { 
            [Priority.URGENT]: 4, 
            [Priority.HIGH]: 3, 
            [Priority.MEDIUM]: 2, 
            [Priority.LOW]: 1 
          };
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) comparison = 0;
          else if (!a.dueDate) comparison = 1;
          else if (!b.dueDate) comparison = -1;
          else comparison = a.dueDate.getTime() - b.dueDate.getTime();
          break;
        default:
          comparison = 0;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }

  /**
   * Inicializa dados de exemplo para teste
   */
  async seedData(): Promise<void> {
    const sampleTodos: CreateTodoDto[] = [
      {
        title: 'Estudar TypeScript',
        description: 'Revisar conceitos avançados de TypeScript',
        priority: Priority.HIGH,
        category: 'Estudos',
        tags: ['typescript', 'programming']
      },
      {
        title: 'Fazer compras',
        description: 'Comprar ingredientes para o jantar',
        priority: Priority.MEDIUM,
        category: 'Pessoal',
        tags: ['compras', 'casa']
      },
      {
        title: 'Exercitar-se',
        description: 'Fazer 30 minutos de exercício',
        priority: Priority.HIGH,
        category: 'Saúde',
        tags: ['exercício', 'saúde']
      },
      {
        title: 'Revisar código',
        description: 'Revisar pull requests pendentes',
        priority: Priority.URGENT,
        category: 'Trabalho',
        tags: ['code-review', 'trabalho']
      }
    ];

    for (const todoData of sampleTodos) {
      await this.create(todoData);
    }
  }

  /**
   * Limpa todos os Todos (útil para testes)
   */
  async clear(): Promise<void> {
    this.todos.clear();
  }
}
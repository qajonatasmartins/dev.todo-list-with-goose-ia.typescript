import { Request, Response, NextFunction } from 'express';
import { todoService } from '../services';
import { ApiResponse, CreateTodoDto, UpdateTodoDto, TodoFilters, Priority, PaginationOptions } from '../models';

/**
 * Controller responsável por gerenciar as requisições relacionadas aos Todos
 */
export class TodoController {

  /**
   * Cria um novo Todo
   */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validação básica
      if (!req.body.title || req.body.title.trim().length === 0) {
        const response: ApiResponse = {
          success: false,
          message: 'Título é obrigatório',
          error: 'VALIDATION_ERROR'
        };
        res.status(400).json(response);
        return;
      }

      const createTodoDto: CreateTodoDto = {
        title: req.body.title?.trim(),
        description: req.body.description?.trim(),
        priority: req.body.priority,
        category: req.body.category?.trim(),
        dueDate: req.body.dueDate ? new Date(req.body.dueDate) : undefined,
        tags: req.body.tags || []
      };

      const todo = await todoService.create(createTodoDto);

      const response: ApiResponse = {
        success: true,
        message: 'Todo criado com sucesso',
        data: todo
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Lista todos os Todos com filtros e paginação
   */
  findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Parse dos filtros da query string
      const filters: TodoFilters = {
        completed: req.query.completed ? req.query.completed === 'true' : undefined,
        priority: req.query.priority as Priority || undefined,
        category: req.query.category as string || undefined,
        search: req.query.search as string || undefined,
        tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
        dueDate: req.query.dueDateFrom || req.query.dueDateTo ? {
          from: req.query.dueDateFrom ? new Date(req.query.dueDateFrom as string) : undefined,
          to: req.query.dueDateTo ? new Date(req.query.dueDateTo as string) : undefined
        } : undefined
      };

      // Parse das opções de paginação
      const pagination: PaginationOptions = {
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
        sortBy: req.query.sortBy as any || 'createdAt',
        sortOrder: req.query.sortOrder as 'asc' | 'desc' || 'desc'
      };

      const result = await todoService.findAll(filters, pagination);

      const response = {
        success: true,
        message: `${result.data.length} todos encontrados`,
        data: result.data,
        pagination: result.pagination
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Busca um Todo por ID
   */
  findById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const todo = await todoService.findById(id);

      if (!todo) {
        const response: ApiResponse = {
          success: false,
          message: 'Todo não encontrado',
          error: 'NOT_FOUND'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: 'Todo encontrado',
        data: todo
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Atualiza um Todo
   */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      
      const updateTodoDto: UpdateTodoDto = {
        title: req.body.title !== undefined ? req.body.title?.trim() : undefined,
        description: req.body.description !== undefined ? req.body.description?.trim() : undefined,
        completed: req.body.completed,
        priority: req.body.priority,
        category: req.body.category !== undefined ? req.body.category?.trim() : undefined,
        dueDate: req.body.dueDate !== undefined ? (req.body.dueDate ? new Date(req.body.dueDate) : null) : undefined,
        tags: req.body.tags
      };

      const updatedTodo = await todoService.update(id, updateTodoDto);

      if (!updatedTodo) {
        const response: ApiResponse = {
          success: false,
          message: 'Todo não encontrado',
          error: 'NOT_FOUND'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: 'Todo atualizado com sucesso',
        data: updatedTodo
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Remove um Todo
   */
  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const deleted = await todoService.delete(id);

      if (!deleted) {
        const response: ApiResponse = {
          success: false,
          message: 'Todo não encontrado',
          error: 'NOT_FOUND'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: 'Todo removido com sucesso'
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Alterna o status de completo de um Todo
   */
  toggleComplete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const updatedTodo = await todoService.toggleComplete(id);

      if (!updatedTodo) {
        const response: ApiResponse = {
          success: false,
          message: 'Todo não encontrado',
          error: 'NOT_FOUND'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: `Todo marcado como ${updatedTodo.completed ? 'completo' : 'pendente'}`,
        data: updatedTodo
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Retorna estatísticas dos Todos
   */
  getStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = await todoService.getStats();

      const response: ApiResponse = {
        success: true,
        message: 'Estatísticas obtidas com sucesso',
        data: stats
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Remove todos os todos completados
   */
  clearCompleted = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const deletedCount = await todoService.clearCompleted();

      const response: ApiResponse = {
        success: true,
        message: `${deletedCount} todos completados removidos com sucesso`,
        data: { deletedCount }
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Inicializa dados de exemplo
   */
  seedData = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await todoService.seedData();

      const response: ApiResponse = {
        success: true,
        message: 'Dados de exemplo criados com sucesso'
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };
}
import { Router } from 'express';
import { todoRoutes } from './todoRoutes';
import { ApiResponse } from '../models';

/**
 * Router principal da aplicação
 */
export const routes = Router();

// Rota de health check
routes.get('/health', (req, res) => {
  const response: ApiResponse = {
    success: true,
    message: 'API Todo List está funcionando!',
    data: {
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development'
    }
  };

  res.json(response);
});

// Rota principal de informações da API
routes.get('/', (req, res) => {
  const response: ApiResponse = {
    success: true,
    message: 'API Todo List - Node.js + TypeScript',
    data: {
      version: '1.0.0',
      description: 'API RESTful para gerenciamento de lista de tarefas',
      endpoints: {
        health: 'GET /health',
        todos: {
          list: 'GET /todos',
          create: 'POST /todos',
          getById: 'GET /todos/:id',
          update: 'PUT /todos/:id',
          toggle: 'PATCH /todos/:id/toggle',
          delete: 'DELETE /todos/:id',
          stats: 'GET /todos/stats',
          seed: 'POST /todos/seed',
          clearCompleted: 'DELETE /todos/completed'
        }
      },
      filters: {
        completed: '?completed=true|false',
        priority: '?priority=low|medium|high|urgent',
        category: '?category=categoria',
        search: '?search=termo',
        tags: '?tags=tag1,tag2',
        dueDate: '?dueDateFrom=2024-01-01&dueDateTo=2024-12-31'
      },
      pagination: {
        page: '?page=1',
        limit: '?limit=10',
        sortBy: '?sortBy=title|createdAt|updatedAt|priority|dueDate',
        sortOrder: '?sortOrder=asc|desc'
      }
    }
  };

  res.json(response);
});

// Rotas de todos
routes.use('/todos', todoRoutes);
import { Request, Response, NextFunction } from 'express';
import { validateCreateTodo, validateUpdateTodo } from '../utils';
import { ApiResponse } from '../models';

/**
 * Middleware para validar dados de criação de Todo
 */
export const validateCreateTodoMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const validation = validateCreateTodo(req.body);

  if (!validation.isValid) {
    const response: ApiResponse = {
      success: false,
      message: 'Dados de entrada inválidos',
      error: validation.errors.join(', ')
    };

    res.status(400).json(response);
    return;
  }

  next();
};

/**
 * Middleware para validar dados de atualização de Todo
 */
export const validateUpdateTodoMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const validation = validateUpdateTodo(req.body);

  if (!validation.isValid) {
    const response: ApiResponse = {
      success: false,
      message: 'Dados de entrada inválidos',
      error: validation.errors.join(', ')
    };

    res.status(400).json(response);
    return;
  }

  next();
};
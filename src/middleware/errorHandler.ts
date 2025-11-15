import { Request, Response, NextFunction } from 'express';
import { ApiResponse, ApiError } from '../models';

/**
 * Middleware para tratamento global de erros
 */
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Erro capturado:', error);

  const apiError: ApiError = {
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Erro interno do servidor'
  };

  let statusCode = 500;

  // Tratamento específico para diferentes tipos de erro
  if (error.name === 'ValidationError') {
    statusCode = 400;
    apiError.code = 'VALIDATION_ERROR';
    apiError.message = 'Dados inválidos fornecidos';
    apiError.details = error.message;
  } else if (error.name === 'NotFoundError') {
    statusCode = 404;
    apiError.code = 'NOT_FOUND';
    apiError.message = error.message || 'Recurso não encontrado';
  } else if (error.name === 'UnauthorizedError') {
    statusCode = 401;
    apiError.code = 'UNAUTHORIZED';
    apiError.message = 'Não autorizado';
  }

  const response: ApiResponse = {
    success: false,
    message: apiError.message,
    error: apiError.code
  };

  res.status(statusCode).json(response);
};

/**
 * Middleware para capturar rotas não encontradas
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const response: ApiResponse = {
    success: false,
    message: `Rota não encontrada: ${req.method} ${req.path}`,
    error: 'NOT_FOUND'
  };

  res.status(404).json(response);
};
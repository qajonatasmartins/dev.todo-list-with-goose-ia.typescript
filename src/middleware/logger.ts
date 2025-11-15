import { Request, Response, NextFunction } from 'express';

/**
 * Middleware simples para log de requisições
 */
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.url;
  const userAgent = req.get('User-Agent') || 'Unknown';

  console.log(`[${timestamp}] ${method} ${url} - ${userAgent}`);

  // Log do corpo da requisição para métodos POST, PUT, PATCH (apenas em desenvolvimento)
  if (process.env.NODE_ENV === 'development' && ['POST', 'PUT', 'PATCH'].includes(method)) {
    console.log('Body:', JSON.stringify(req.body, null, 2));
  }

  next();
};
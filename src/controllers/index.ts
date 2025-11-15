export * from './TodoController';

// Instância singleton do controlador para uso nas rotas
import { TodoController } from './TodoController';
export const todoController = new TodoController();
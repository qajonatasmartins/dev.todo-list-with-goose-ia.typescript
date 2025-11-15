export * from './TodoService';

// Instância singleton do serviço para uso em toda a aplicação
import { TodoService } from './TodoService';
export const todoService = new TodoService();
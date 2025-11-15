import { Router } from 'express';
import { todoController } from '../controllers';

/**
 * Rotas para gerenciamento de Todos
 */
export const todoRoutes = Router();

/**
 * @swagger
 * /api/todos:
 *   get:
 *     summary: Lista todas as tarefas
 *     description: Retorna uma lista paginada de tarefas com opções de filtro
 *     tags: [Todos]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número da página para paginação
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Número de itens por página
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Busca por texto no título ou descrição
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, completed, pending]
 *           default: all
 *         description: Filtrar por status de conclusão
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [urgent, high, medium, low]
 *         description: Filtrar por prioridade
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filtrar por categoria
 *     responses:
 *       200:
 *         description: Lista de tarefas retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedTodos'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
todoRoutes.get('/', todoController.findAll);

/**
 * @swagger
 * /api/todos/stats:
 *   get:
 *     summary: Obtém estatísticas das tarefas
 *     description: Retorna estatísticas agregadas sobre todas as tarefas
 *     tags: [Stats]
 *     responses:
 *       200:
 *         description: Estatísticas retornadas com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TodoStats'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
todoRoutes.get('/stats', todoController.getStats);

/**
 * @swagger
 * /api/todos/seed:
 *   post:
 *     summary: Inicializa dados de exemplo
 *     description: Adiciona tarefas de exemplo para demonstração
 *     tags: [Utilities]
 *     responses:
 *       201:
 *         description: Dados de exemplo criados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Dados de exemplo criados com sucesso"
 *                 count:
 *                   type: number
 *                   example: 5
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
todoRoutes.post('/seed', todoController.seedData);

/**
 * @swagger
 * /api/todos/completed:
 *   delete:
 *     summary: Remove todas as tarefas concluídas
 *     description: Exclui todas as tarefas que estão marcadas como concluídas
 *     tags: [Utilities]
 *     responses:
 *       200:
 *         description: Tarefas concluídas removidas com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Tarefas concluídas removidas com sucesso"
 *                 count:
 *                   type: number
 *                   example: 3
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
todoRoutes.delete('/completed', todoController.clearCompleted);

/**
 * @swagger
 * /api/todos/{id}:
 *   get:
 *     summary: Busca uma tarefa por ID
 *     description: Retorna uma tarefa específica pelo seu ID
 *     tags: [Todos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único da tarefa
 *     responses:
 *       200:
 *         description: Tarefa encontrada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Todo'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
todoRoutes.get('/:id', todoController.findById);

/**
 * @swagger
 * /api/todos:
 *   post:
 *     summary: Cria uma nova tarefa
 *     description: Adiciona uma nova tarefa à lista
 *     tags: [Todos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTodoDto'
 *     responses:
 *       201:
 *         description: Tarefa criada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Todo'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
todoRoutes.post('/', todoController.create);

/**
 * @swagger
 * /api/todos/{id}:
 *   put:
 *     summary: Atualiza uma tarefa
 *     description: Atualiza completamente uma tarefa existente
 *     tags: [Todos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único da tarefa
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateTodoDto'
 *     responses:
 *       200:
 *         description: Tarefa atualizada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Todo'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
todoRoutes.put('/:id', todoController.update);

/**
 * @swagger
 * /api/todos/{id}/toggle:
 *   patch:
 *     summary: Alterna o status de conclusão
 *     description: Marca uma tarefa como concluída ou pendente
 *     tags: [Todos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único da tarefa
 *     responses:
 *       200:
 *         description: Status da tarefa alterado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Todo'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
todoRoutes.patch('/:id/toggle', todoController.toggleComplete);

/**
 * @swagger
 * /api/todos/{id}:
 *   delete:
 *     summary: Remove uma tarefa
 *     description: Exclui permanentemente uma tarefa da lista
 *     tags: [Todos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único da tarefa
 *     responses:
 *       200:
 *         description: Tarefa removida com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Todo removido com sucesso"
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
todoRoutes.delete('/:id', todoController.delete);
import swaggerJSDoc from 'swagger-jsdoc';
import { SwaggerDefinition } from 'swagger-jsdoc';

const swaggerDefinition: SwaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Todo List API',
    version: '1.0.0',
    description: 'Uma API RESTful completa para gerenciamento de tarefas (Todo List) construída com Node.js e TypeScript',
    contact: {
      name: 'API Support',
      email: 'support@todolist.com'
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Servidor de desenvolvimento'
    }
  ],
  components: {
    schemas: {
      Todo: {
        type: 'object',
        required: ['id', 'title', 'completed', 'createdAt', 'updatedAt'],
        properties: {
          id: {
            type: 'string',
            description: 'ID único da tarefa',
            example: '1'
          },
          title: {
            type: 'string',
            description: 'Título da tarefa',
            example: 'Estudar TypeScript'
          },
          description: {
            type: 'string',
            description: 'Descrição detalhada da tarefa',
            example: 'Revisar os conceitos de interfaces e tipos'
          },
          completed: {
            type: 'boolean',
            description: 'Status de conclusão da tarefa',
            example: false
          },
          priority: {
            type: 'string',
            enum: ['urgent', 'high', 'medium', 'low'],
            description: 'Prioridade da tarefa',
            example: 'high'
          },
          category: {
            type: 'string',
            description: 'Categoria da tarefa',
            example: 'estudos'
          },
          dueDate: {
            type: 'string',
            format: 'date-time',
            description: 'Data de vencimento da tarefa',
            example: '2024-12-31T23:59:59.000Z'
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Data de criação da tarefa',
            example: '2024-01-15T10:30:00.000Z'
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Data da última atualização da tarefa',
            example: '2024-01-15T10:30:00.000Z'
          }
        }
      },
      CreateTodoDto: {
        type: 'object',
        required: ['title'],
        properties: {
          title: {
            type: 'string',
            description: 'Título da tarefa',
            example: 'Nova tarefa'
          },
          description: {
            type: 'string',
            description: 'Descrição da tarefa',
            example: 'Descrição detalhada da nova tarefa'
          },
          priority: {
            type: 'string',
            enum: ['urgent', 'high', 'medium', 'low'],
            description: 'Prioridade da tarefa',
            example: 'medium'
          },
          category: {
            type: 'string',
            description: 'Categoria da tarefa',
            example: 'trabalho'
          },
          dueDate: {
            type: 'string',
            format: 'date-time',
            description: 'Data de vencimento da tarefa',
            example: '2024-12-31T23:59:59.000Z'
          }
        }
      },
      UpdateTodoDto: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'Título da tarefa',
            example: 'Tarefa atualizada'
          },
          description: {
            type: 'string',
            description: 'Descrição da tarefa',
            example: 'Descrição atualizada'
          },
          completed: {
            type: 'boolean',
            description: 'Status de conclusão',
            example: true
          },
          priority: {
            type: 'string',
            enum: ['urgent', 'high', 'medium', 'low'],
            description: 'Prioridade da tarefa',
            example: 'high'
          },
          category: {
            type: 'string',
            description: 'Categoria da tarefa',
            example: 'pessoal'
          },
          dueDate: {
            type: 'string',
            format: 'date-time',
            description: 'Data de vencimento da tarefa',
            example: '2024-12-31T23:59:59.000Z'
          }
        }
      },
      TodoStats: {
        type: 'object',
        properties: {
          total: {
            type: 'number',
            description: 'Total de tarefas',
            example: 10
          },
          completed: {
            type: 'number',
            description: 'Tarefas concluídas',
            example: 6
          },
          pending: {
            type: 'number',
            description: 'Tarefas pendentes',
            example: 4
          },
          urgent: {
            type: 'number',
            description: 'Tarefas urgentes',
            example: 2
          },
          overdue: {
            type: 'number',
            description: 'Tarefas em atraso',
            example: 1
          }
        }
      },
      PaginatedTodos: {
        type: 'object',
        properties: {
          data: {
            type: 'array',
            items: {
              $ref: '#/components/schemas/Todo'
            }
          },
          pagination: {
            type: 'object',
            properties: {
              page: {
                type: 'number',
                description: 'Página atual',
                example: 1
              },
              limit: {
                type: 'number',
                description: 'Itens por página',
                example: 10
              },
              total: {
                type: 'number',
                description: 'Total de itens',
                example: 25
              },
              totalPages: {
                type: 'number',
                description: 'Total de páginas',
                example: 3
              }
            }
          }
        }
      },
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'string',
            description: 'Mensagem de erro',
            example: 'Recurso não encontrado'
          }
        }
      }
    },
    responses: {
      NotFound: {
        description: 'Recurso não encontrado',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            }
          }
        }
      },
      BadRequest: {
        description: 'Requisição inválida',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            }
          }
        }
      },
      InternalServerError: {
        description: 'Erro interno do servidor',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            }
          }
        }
      }
    }
  },
  tags: [
    {
      name: 'Todos',
      description: 'Operações relacionadas ao gerenciamento de tarefas'
    },
    {
      name: 'Stats',
      description: 'Estatísticas e relatórios'
    },
    {
      name: 'Utilities',
      description: 'Utilitários e ferramentas auxiliares'
    }
  ]
};

const options = {
  definition: swaggerDefinition,
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'], // Caminhos para os arquivos que contêm as anotações
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;
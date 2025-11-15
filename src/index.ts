import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import { routes } from './routes';
import { requestLogger, errorHandler, notFoundHandler } from './middleware';
import swaggerSpec from './config/swagger';

// Carrega variáveis de ambiente
dotenv.config();

/**
 * Configuração e inicialização do servidor Express
 */
class App {
  public app: express.Application;
  private port: number;

  constructor() {
    this.app = express();
    this.port = parseInt(process.env.PORT || '3000', 10);
    
    this.setupMiddlewares();
    this.setupRoutes();
    this.setupErrorHandlers();
  }

  /**
   * Configura middlewares gerais
   */
  private setupMiddlewares(): void {
    // CORS para permitir requisições de diferentes origens
    this.app.use(cors());

    // Parse de JSON
    this.app.use(express.json());

    // Parse de URL encoded
    this.app.use(express.urlencoded({ extended: true }));

    // Servir arquivos estáticos do frontend
    this.app.use(express.static(path.join(__dirname, '../public')));

    // Logger de requisições
    this.app.use(requestLogger);
  }

  /**
   * Configura as rotas
   */
  private setupRoutes(): void {
    // Configuração do Swagger UI
    const swaggerOptions = {
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: 'Todo List API Documentation',
      swaggerOptions: {
        docExpansion: 'list',
        filter: true,
        showRequestDuration: true,
        tryItOutEnabled: true
      }
    };

    // Rota para a documentação Swagger
    this.app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerOptions));
    
    // Rota para o JSON da documentação
    this.app.get('/api-docs.json', (req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.send(swaggerSpec);
    });

    // Rotas da API
    this.app.use('/api', routes);
    
    // Rota para servir o frontend
    this.app.get('/', (req, res) => {
      res.sendFile(path.join(__dirname, '../public/index.html'));
    });

    // Rota para informações da API
    this.app.get('/api-info', (req, res) => {
      res.json({
        success: true,
        message: 'API Todo List - Node.js + TypeScript',
        data: {
          version: '1.0.0',
          apiPath: '/api',
          documentation: {
            swagger: 'http://localhost:' + this.port + '/api-docs',
            swaggerJson: 'http://localhost:' + this.port + '/api-docs.json',
            health: 'GET /api/health',
            todos: 'GET /api/todos',
            create: 'POST /api/todos'
          }
        }
      });
    });
  }

  /**
   * Configura tratadores de erro
   */
  private setupErrorHandlers(): void {
    // Handler para rotas não encontradas
    this.app.use(notFoundHandler);

    // Handler global de erros
    this.app.use(errorHandler);
  }

  /**
   * Inicia o servidor
   */
  public start(): void {
    this.app.listen(this.port, () => {
      console.log(`🚀 Servidor rodando na porta ${this.port}`);
      console.log(`📍 Frontend disponível em: http://localhost:${this.port}`);
      console.log(`📍 API disponível em: http://localhost:${this.port}/api`);
      console.log(`📚 Documentação Swagger: http://localhost:${this.port}/api-docs`);
      console.log(`💻 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📖 Health check: http://localhost:${this.port}/api/health`);
    });
  }
}

// Inicializa e inicia a aplicação
const app = new App();
app.start();
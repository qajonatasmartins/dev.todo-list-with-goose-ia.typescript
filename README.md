# 📝 Todo List API - Node.js + TypeScript

Uma API RESTful completa para gerenciamento de lista de tarefas (Todo List) construída com Node.js, Express e TypeScript.

## 🚀 Características

- ✅ **TypeScript** - Tipagem forte e desenvolvimento mais seguro
- 🌐 **RESTful API** - Endpoints padronizados e bem estruturados
- 📊 **Modelo de dados robusto** - Interfaces e enums bem definidos
- 🔍 **Filtros e busca** - Filtragem por status, prioridade e busca textual
- 📈 **Estatísticas** - Dashboard com métricas dos todos
- 🛡️ **Validação** - Validação completa de dados de entrada
- 🎯 **Middleware** - Sistema de middleware para logs e tratamento de erros
- 📱 **CORS habilitado** - Pronto para uso com frontend

## 🛠️ Tecnologias Utilizadas

- **Node.js** - Runtime JavaScript
- **TypeScript** - Superset do JavaScript com tipagem
- **Express** - Framework web minimalista
- **CORS** - Middleware para Cross-Origin Resource Sharing
- **Dotenv** - Gerenciamento de variáveis de ambiente

## 📁 Estrutura do Projeto

```
src/
├── controllers/     # Controllers da API
├── middleware/      # Middlewares personalizados
├── models/          # Interfaces e tipos TypeScript
├── routes/          # Definições de rotas
├── services/        # Lógica de negócio
├── utils/           # Utilitários e validações
└── index.ts         # Ponto de entrada da aplicação
```

## 🚀 Como Executar

### Pré-requisitos

- Node.js (versão 16 ou superior)
- npm ou yarn

### Instalação

1. Clone o repositório:
```bash
git clone <url-do-repositorio>
cd goose-ia
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

4. Execute o projeto:

**Modo Desenvolvimento:**
```bash
npm run dev
```

**Modo Produção:**
```bash
npm run build
npm start
```

O servidor estará rodando em `http://localhost:3000`

## 📚 Documentação da API

### Endpoints Principais

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/health` | Health check da API |
| GET | `/api/todos` | Lista todos os todos |
| GET | `/api/todos/:id` | Busca todo por ID |
| POST | `/api/todos` | Cria novo todo |
| PUT | `/api/todos/:id` | Atualiza todo |
| PATCH | `/api/todos/:id/toggle` | Alterna status do todo |
| DELETE | `/api/todos/:id` | Remove todo |
| GET | `/api/todos/stats` | Estatísticas dos todos |

### Modelo de Dados

#### Todo
```typescript
{
  id: string;           // ID único gerado automaticamente
  title: string;        // Título do todo (obrigatório)
  description?: string; // Descrição opcional
  completed: boolean;   // Status de conclusão
  createdAt: Date;      // Data de criação
  updatedAt: Date;      // Data de atualização
  priority: "low" | "medium" | "high"; // Prioridade
}
```

### Filtros Disponíveis

- **Por status:** `?completed=true|false`
- **Por prioridade:** `?priority=low|medium|high`
- **Busca textual:** `?search=termo`

### Exemplos de Uso

#### 1. Criar um novo todo
```bash
curl -X POST http://localhost:3000/api/todos \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Implementar autenticação",
    "description": "Adicionar sistema de login e registro",
    "priority": "high"
  }'
```

#### 2. Listar todos os todos
```bash
curl http://localhost:3000/api/todos
```

#### 3. Filtrar todos completos
```bash
curl "http://localhost:3000/api/todos?completed=true"
```

#### 4. Buscar por prioridade
```bash
curl "http://localhost:3000/api/todos?priority=high"
```

#### 5. Alternar status de um todo
```bash
curl -X PATCH http://localhost:3000/api/todos/todo_123_abc/toggle
```

#### 6. Obter estatísticas
```bash
curl http://localhost:3000/api/todos/stats
```

## 📋 Scripts Disponíveis

- `npm run dev` - Executa em modo desenvolvimento com hot reload
- `npm run dev:watch` - Executa com nodemon (auto-restart)
- `npm run build` - Compila TypeScript para JavaScript
- `npm start` - Executa a versão compilada

## 🏗️ Arquitetura

### Padrões Utilizados

- **MVC (Model-View-Controller)** - Separação clara de responsabilidades
- **Repository Pattern** - Camada de serviço para lógica de negócio
- **Middleware Pattern** - Interceptadores para logs e validações
- **DTO (Data Transfer Object)** - Interfaces para transferência de dados

### Recursos Implementados

- ✅ CRUD completo de todos
- ✅ Validação de dados
- ✅ Filtros e busca
- ✅ Sistema de prioridades
- ✅ Estatísticas e métricas
- ✅ Logs de requisições
- ✅ Tratamento de erros
- ✅ Tipagem completa com TypeScript

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença ISC.

---

**Desenvolvido com ❤️ usando Node.js e TypeScript**
# Task Manager (NestJS + Angular)

Aplicação full-stack para gerenciamento de tarefas por usuário, com backend em **NestJS** (REST + GraphQL) e frontend em **Angular**.

O projeto inclui autenticação JWT, isolamento de tarefas por usuário, validação de dados, logs de requisições/erros e testes automatizados.

## Stack

- **Backend:** Node.js, NestJS, TypeScript, TypeORM
- **Banco de dados:** PostgreSQL (padrão) ou SQLite via `sql.js` (modo local/testes)
- **Auth:** JWT (`@nestjs/jwt` / Passport)
- **API:** REST + GraphQL (Apollo)
- **Frontend:** Angular (standalone), Angular CDK (drag-and-drop)
- **Testes:** Jest (backend/e2e) e Vitest (frontend)

## Funcionalidades

- Cadastro e login de usuários
- Autenticação com token JWT
- CRUD de tarefas (criar, listar, editar, alterar status, excluir)
- Tarefas isoladas por usuário autenticado
- Quadro Kanban no frontend (`OPEN`, `IN_PROGRESS`, `DONE`)
- Busca/filtro de tarefas
- Logs HTTP no backend (sem registrar senha/token)

## Pré-requisitos

- Node.js + npm
- PostgreSQL local (se usar o modo padrão `postgres`)

> Para o frontend, use uma versão do Node compatível com o Angular CLI do projeto (ex.: Node 24.x). Se usar `nvm`, selecione a versão antes de rodar o `client/`.

## Configuração do `.env` (segura)

Documentar a **configuração** do `.env` é seguro quando você registra apenas os **nomes das variáveis** e **valores de exemplo/placeholders**.

**Não é seguro** colocar no README (ou no Git) valores reais como:
- senha real do banco (`DB_PASSWORD`)
- segredo real do JWT (`JWT_SECRET`)
- credenciais/URLs privadas de ambientes reais

### Como configurar

1. Copie o arquivo de exemplo:

```bash
cp .env.example .env
```

2. Edite o `.env` com os valores do seu ambiente local.

O `.env` já está no `.gitignore` (não deve ser commitado). O `.env.example` deve conter apenas placeholders.

### Variáveis de ambiente

```env
# Database
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=task_management
# Use false em produção e rode migrations.
DB_SYNCHRONIZE=true

# Modo SQLite local (alternativa para desenvolvimento/testes)
# DB_TYPE=sqljs
# DB_FILE=task-management.sqlite

# Auth
JWT_SECRET=change-me

# App
PORT=3000
CORS_ORIGIN=http://localhost:4200
LOG_LEVEL=log
```

Observações:
- `DB_SYNCHRONIZE=true` é recomendado apenas para desenvolvimento local.
- `JWT_SECRET` deve ser um valor forte no seu ambiente local (não compartilhe/publicue).
- `CORS_ORIGIN` controla qual origem do frontend pode acessar a API.

## Como rodar (backend)

Na raiz do projeto:

```bash
npm install
npm run start:dev
```

API (padrão): `http://localhost:3000`

### Modo SQLite local (opcional, sem PostgreSQL)

```bash
DB_TYPE=sqljs DB_FILE=task-management.sqlite JWT_SECRET=change-me CORS_ORIGIN=http://localhost:4200 npm run start:dev
```

## Como rodar (frontend)

Em outro terminal:

```bash
cd client
npm install
npm start
```

Frontend: `http://localhost:4200`

## GraphQL

- Endpoint GraphQL: `http://localhost:3000/graphql`
- O GraphQL funciona em paralelo com a API REST.

Operações principais:
- `signUp(input: { username, password })`
- `signIn(input: { username, password }) { accessToken }`
- `me { id username }` (requer JWT)
- `tasks(filter: { status, search })` (requer JWT)
- `createTask`, `updateTask`, `updateTaskStatus`, `deleteTask` (requer JWT)

Para operações protegidas, envie o header:

```json
{
  "Authorization": "Bearer SEU_TOKEN_AQUI"
}
```

## Rotas REST principais

### Auth
- `POST /auth/signup` — cria usuário
- `POST /auth/signin` — retorna JWT (texto)
- `GET /auth/me` — retorna usuário autenticado (requer JWT)

### Tasks (requer JWT)
- `GET /tasks` — lista tarefas do usuário (`status` e `search` opcionais)
- `GET /tasks/:id` — detalhe da tarefa
- `POST /tasks` — cria tarefa
- `PATCH /tasks/:id` — atualiza título/descrição
- `PATCH /tasks/:id/status` — atualiza status
- `DELETE /tasks/:id` — remove tarefa

## Testes

### Backend

```bash
npm test
npm run test:e2e
```

### Frontend

```bash
cd client
npm test -- --watch=false
```

## Observações

- O projeto está configurado para uso local/desenvolvimento.
- Não há deploy configurado neste repositório.
- Não commite arquivos locais como `.env`, `*.sqlite`, `dist/` e `node_modules/`.

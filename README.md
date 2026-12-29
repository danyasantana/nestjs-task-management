# Task Manager (NestJS + Angular)

![CI](https://github.com/danyasantana/nestjs-task-management/actions/workflows/ci.yml/badge.svg)

![Kanban do Task Manager](docs/images/task-manager-1-kanban.png)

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

- Node.js 24.x + npm (mesma versão usada no CI)
- PostgreSQL local (se usar o modo padrão `postgres`)

> O frontend usa Angular CLI e o CI roda em Node 24.x. Se usar `nvm`, selecione Node 24.x antes de rodar o `client/`.

## Configuração do `.env`

Copie `.env.example` para `.env` e preencha os valores do seu ambiente local:

```bash
cp .env.example .env
```

- `.env` já está no `.gitignore` (não commitar).
- Use apenas placeholders no `.env.example`; nunca publique segredos reais (`DB_PASSWORD`, `JWT_SECRET`).
- `DB_SYNCHRONIZE=true` é apenas para desenvolvimento local.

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
- `POST /auth/signin` — retorna o token JWT como texto simples (não JSON)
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

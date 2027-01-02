# Task Manager (NestJS + Angular)

![CI](https://github.com/danyasantana/nestjs-task-management/actions/workflows/ci.yml/badge.svg)

![Kanban do Task Manager](docs/images/task-manager-1-kanban.png)

Aplicação full-stack para gerenciamento de tarefas por usuário, com backend em **NestJS** (REST + GraphQL) e frontend em **Angular**.

Projeto de portfólio para praticar API REST e GraphQL, autenticação e testes com NestJS, e consumo de uma API por um front-end em Angular.

## Stack

- **Backend:** Node.js, NestJS 11, TypeScript, TypeORM
- **Banco de dados:** PostgreSQL (padrão) ou SQLite via `sql.js` (modo local/testes)
- **Auth:** JWT (`@nestjs/jwt` / Passport)
- **API:** REST + GraphQL (Apollo)
- **Frontend:** Angular 22 (standalone), Angular CDK (drag-and-drop)
- **Testes:** Jest (backend/e2e) e Vitest (frontend)

## Funcionalidades

- Cadastro e login de usuários
- Autenticação com token JWT
- CRUD de tarefas (criar, listar, editar, alterar status, excluir)
- Tarefas isoladas por usuário autenticado
- Quadro Kanban no frontend (`OPEN`, `IN_PROGRESS`, `DONE`)
- Busca/filtro de tarefas
- Logs HTTP no backend (sem registrar senha/token)

## Segurança e qualidade

- **Hash de senhas:** armazenadas com bcrypt, nunca em texto puro.
- **Rate limit no login e no cadastro:** por padrão, 5 tentativas por minuto por IP em `POST /auth/signin`, `POST /auth/signup` e nas mutations `signIn` e `signUp` (REST e GraphQL). Ao exceder, a API responde `429`. Configurável com `THROTTLE_TTL` e `THROTTLE_LIMIT`.
- **Validação de dados:** DTOs com `class-validator` e `ValidationPipe` (`whitelist` e `transform`). Entradas inválidas, como `title: null`, retornam `400`.
- **Testes automatizados:** 27 no total. Back-end: 18 (12 unitários e 6 e2e, incluindo o caso do `429`). Front-end: 9.
- **CI:** o GitHub Actions executa testes e build do back-end e do front-end em push e pull request.
- **Dependências:** as vulnerabilidades conhecidas e o plano de atualização estão em [SECURITY.md](SECURITY.md).

## Organização do backend

- `src/app.module.ts`: módulo raiz (configuração, TypeORM, GraphQL e throttler).
- `src/auth/`: módulo de autenticação (cadastro/login, JWT, usuários e guards).
- `src/tasks/`: módulo de tarefas (CRUD REST/GraphQL, entidade e regras por usuário).
- `src/common/`: utilitários compartilhados (ex.: guard de rate limit para GraphQL).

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

No modo PostgreSQL (padrão), crie o banco antes de iniciar (ajuste o nome se mudar `DB_NAME` no `.env`):

```bash
createdb task_management
```

Na raiz do projeto:

```bash
npm ci
npm run start:dev
```

API (padrão): `http://localhost:3000`

### Modo SQLite local (opcional, sem PostgreSQL)

Em bash:

```bash
DB_TYPE=sqljs DB_FILE=task-management.sqlite JWT_SECRET=change-me CORS_ORIGIN=http://localhost:4200 npm run start:dev
```

No Windows, defina essas variáveis no `.env` (ex.: `DB_TYPE=sqljs`, `DB_FILE=task-management.sqlite`) e rode `npm run start:dev`.

## Como rodar (frontend)

Em outro terminal:

```bash
cd client
npm ci
npm start
```

Frontend: `http://localhost:4200`

### Primeiro uso

Com backend e frontend rodando, abra `http://localhost:4200`, crie uma conta e crie sua primeira tarefa.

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

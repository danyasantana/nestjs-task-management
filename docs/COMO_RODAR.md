# Como rodar o projeto

Sem PostgreSQL, sem Docker e sem serviços pagos: o backend usa **SQLite via `sql.js`** (WASM, sem driver nativo) e grava os dados em `task-management.sqlite` na raiz. O front é **Angular**.

## Pré-requisitos
- Node.js 20.19+ / 22+ / 24+ (testado com Node 24)
- npm

## 1. Backend (NestJS) — porta 3000

```bash
npm install
npm run start:dev
```

Na primeira execução, o arquivo `task-management.sqlite` é criado automaticamente com as tabelas `user` e `task`. Para usar outro arquivo:

```bash
$env:DB_FILE="meu-banco.sqlite"; npm run start:dev
```

Para apagar os dados de teste, pare a API e delete `task-management.sqlite`.

## 2. Front end (Angular) — porta 4200

Em outro terminal:

```bash
cd client
npm install
npm start
```

Acesse `http://localhost:4200`, crie uma conta (signup) e faça login (signin). O token JWT é guardado no `localStorage` e enviado automaticamente pelo interceptor no header `Authorization: Bearer <token>`.

## Rotas da API

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| POST | `/auth/signup` | não | Cria usuário |
| POST | `/auth/signin` | não | Retorna o JWT (texto) |
| GET | `/tasks/me` | JWT | Dados do usuário logado |
| GET | `/tasks?status=OPEN&search=texto` | JWT | Lista só as tarefas do usuário |
| POST | `/tasks` | JWT | Cria tarefa vinculada ao usuário |
| GET | `/tasks/:id` | JWT | Busca tarefa (somente do dono) |
| PATCH | `/tasks/:id/status` | JWT | Atualiza status (somente do dono) |
| DELETE | `/tasks/:id` | JWT | Remove tarefa (somente do dono) |

## Scripts úteis

Backend:
- `npm run build` — compila para `dist/`
- `npm run start:prod` — roda `dist/main`
- `npm test` / `npm run lint`

Front (`client/`):
- `npm start` — dev server
- `npm run build` — build de produção
- `npm test` — testes unitários (Vitest)

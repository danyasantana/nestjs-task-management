# Task Manager: correções e sugestões

Backend em NestJS com PostgreSQL. Frontend planejado em Angular.

O projeto compila e tem boa separação em módulos, validação por DTOs, senhas com bcrypt e autenticação JWT. Os itens abaixo estão em ordem de prioridade.

## 1. Crítico

### [ ] Busca expõe tarefas de outros usuários

**Arquivo:** `src/tasks/tasks-repository.ts`

O `OR` da busca está sem parênteses e escapa dos filtros de usuário e de status.

```ts
if (search) {
  query.andWhere(
    '(LOWER(task.title) LIKE LOWER(:search) OR LOWER(task.description) LIKE LOWER(:search))',
    { search: `%${search}%` },
  );
}
```

O vazamento foi reproduzido com dois usuários em um PostgreSQL local. Com os parênteses, a busca do segundo usuário voltou vazia.

## 2. Necessário antes do frontend

### [ ] Habilitar CORS

**Arquivo:** `src/main.ts`. O Angular roda por padrão na porta 4200.

```ts
app.enableCors({ origin: 'http://localhost:4200' });
```

### [ ] Tratar ID inválido

Hoje `/tasks/abc` retorna 500. Aplique `ParseUUIDPipe` em todas as rotas com `:id`, para retornar 400.

```ts
@Param('id', ParseUUIDPipe) id: string
```

## 3. Segurança e configuração

### [ ] Mover segredos para `.env`

Instale `@nestjs/config`, remova o fallback `'secret'` e tire as credenciais do banco do código.

```ts
// app.module.ts, como primeiro item de imports
ConfigModule.forRoot({ isGlobal: true }),

// auth.module.ts
JwtModule.registerAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    secret: config.getOrThrow<string>('JWT_SECRET'),
    signOptions: { expiresIn: '1h' },
  }),
}),

// jwt.strategy.ts
constructor(config: ConfigService) {
  super({
    secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  });
}
```

- Use `TypeOrmModule.forRootAsync` da mesma forma para o banco.
- Deixe `synchronize: true` apenas em desenvolvimento e use migrations em produção.

### [ ] Reforçar a validação

```ts
// main.ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

// create-task.dto.ts
export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description: string;
}
```

## 4. Melhorias

- [ ] Criar `PATCH /tasks/:id` para editar título e descrição.
- [ ] Mover `GET /tasks/me` para `GET /auth/me`.
- [ ] Atualizar o teste e2e, que ainda espera "Hello World", e testar o isolamento entre usuários.
- [ ] Manter só um lockfile (`package-lock.json` ou `yarn.lock`).
- [ ] Padronizar o idioma das mensagens de erro.
- [ ] Remover o decorator `@EntityRepository`, herança do padrão antigo do TypeORM.
- [ ] Paginar `GET /tasks`.

## 5. Frontend em Angular

### Visual

Quadro Kanban com três colunas (`OPEN`, `IN_PROGRESS`, `DONE`), busca no topo e detalhes da tarefa em um painel lateral.

### Stack

- Componentes standalone e signals para o estado.
- `@angular/cdk/drag-drop` para arrastar os cards.
- Reactive Forms para login, cadastro e tarefas.
- Angular Material ou Tailwind para o estilo.

### Estrutura sugerida

```text
src/app/
  core/            auth.service, auth.interceptor, auth.guard
  features/auth/   login, signup
  features/tasks/  tasks.service, board, task-card, task-form
  shared/          models e componentes reutilizáveis
```

### Integração com a API

| Ação | Rota | Corpo ou parâmetros |
|---|---|---|
| Cadastrar | `POST /auth/signup` | `username`, `password` |
| Entrar | `POST /auth/signin` | `username`, `password` |
| Listar | `GET /tasks` | `status`, `search` (opcionais) |
| Detalhar | `GET /tasks/:id` | |
| Criar | `POST /tasks` | `title`, `description` |
| Mudar status | `PATCH /tasks/:id/status` | `status` |
| Excluir | `DELETE /tasks/:id` | |

O `signin` devolve o token como texto puro:

```ts
signIn(body: Credentials) {
  return this.http.post(`${API}/auth/signin`, body, { responseType: 'text' });
}
```

Interceptor para enviar o token:

```ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();
  if (!token || !req.url.startsWith(API)) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
```

Registre com `provideHttpClient(withInterceptors([authInterceptor]))`.

- O token expira em 1 hora: ao receber 401, limpe a sessão e volte para o login.
- Regras do cadastro: usuário de 4 a 20 caracteres; senha de 8 a 32, com maiúscula, minúscula e número ou símbolo.
- Cadastro com usuário repetido retorna 409.
- No arrastar e soltar, mova o card na hora e desfaça se a API falhar.

### Ordem de implementação

1. [ ] Itens 1 e 2 deste documento.
2. [ ] Login, cadastro, interceptor e guard.
3. [ ] Listagem e criação de tarefas.
4. [ ] Kanban com arrastar e soltar.
5. [ ] Busca, exclusão e estados de carregamento e erro.

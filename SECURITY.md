# Segurança

## Dependências (audit)

Após `npm audit fix` (sem `--force`), ainda restam vulnerabilidades reportadas pelo npm.

- **Total:** 25 (20 moderate, 5 high)
- **Dependências de produção (`npm audit --omit=dev`):** 7 (3 moderate, 4 high)
- **Apenas desenvolvimento/tooling:** 18 (17 moderate, 1 high)

### Produção (restantes)
- `@graphql-tools/utils` (high) — via cadeia `@nestjs/graphql` / `@nestjs/apollo`
- `ws` (high) — via cadeia GraphQL
- `glob` / `minimatch` (moderate) — via `typeorm`

### Motivo
A correção completa sugerida pelo npm exige `npm audit fix --force`, que aplica atualização **breaking** (ex.: atualização major do stack Nest GraphQL/TypeORM). Isso foi adiado para uma atualização planejada/testada, para não quebrar o projeto.

### Mitigação atual
- Não foi usado `--force`.
- Testes unitários/e2e e build foram executados após o fix seguro.
- `npm audit` não é etapa bloqueante no CI.

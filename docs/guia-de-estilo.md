# Task Manager: guia de estilo

Proposta para o quadro Kanban em Angular. Visual limpo e neutro, em que a cor serve principalmente para indicar ação e status.

## Cores (tema claro)

| Uso | Token | Cor |
|---|---|---|
| Fundo | `--color-bg` | `#F9FAFB` |
| Cards e painéis | `--color-surface` | `#FFFFFF` |
| Bordas | `--color-border` | `#E5E7EB` |
| Texto principal | `--color-text` | `#111827` |
| Texto secundário | `--color-text-muted` | `#4B5563` |
| Ação principal | `--color-primary` | `#4F46E5` |
| Aberta (`OPEN`) | `--color-open` | `#475569` |
| Em andamento (`IN_PROGRESS`) | `--color-progress` | `#B45309` |
| Concluída (`DONE`) | `--color-done` | `#15803D` |
| Erro e exclusão | `--color-danger` | `#B91C1C` |

```css
:root {
  --color-bg: #f9fafb;
  --color-surface: #ffffff;
  --color-border: #e5e7eb;
  --color-text: #111827;
  --color-text-muted: #4b5563;
  --color-primary: #4f46e5;
  --color-open: #475569;
  --color-progress: #b45309;
  --color-done: #15803d;
  --color-danger: #b91c1c;

  --radius-control: 6px;
  --radius-card: 10px;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
}

body {
  margin: 0;
  background: var(--color-bg);
  color: var(--color-text);
  font: 400 14px/1.5 Inter, system-ui, sans-serif;
}
```

## Tipografia

| Elemento | Tamanho | Peso |
|---|---|---|
| Título da página | 24 px | 600 |
| Título da coluna | 16 px | 600 |
| Título do card | 14 px | 500 |
| Corpo e descrição | 14 px | 400 |

A fonte Inter precisa ser carregada no projeto. Sem ela, vale a fonte do sistema.

## Espaçamento e formas

- Use múltiplos de 4 px.
- Cantos de 6 px em botões e campos e de 10 px em cards.
- Cards com borda de 1 px e sombra apenas ao arrastar.

## Componentes

- **Botões:** um principal por tela. "Excluir" fica discreto e pede confirmação.
- **Card:** título em até duas linhas e descrição em uma.
- **Status:** texto ou ícone além da cor.
- **Formulários:** rótulo sempre visível e erro logo abaixo do campo.

## Estados

| Estado | O que mostrar |
|---|---|
| Vazio | Mensagem curta e botão para criar tarefa |
| Carregando | Esqueletos no formato dos cards |
| Erro | O que falhou e botão para tentar de novo |

## Acessibilidade e responsividade

- Foco do teclado sempre visível.
- Menu "Mover para" como alternativa ao arrastar.
- No celular, abas no lugar das três colunas.
# AGENTS — Veneza Smart Order AI

ERP de panificação congelada para a Veneza Foods. Controla pedidos inteligentes, comodatos, manutenção, trocas e devoluções — sem exibir valores monetários.

## Tech Stack

| Camada | Tecnologia |
|--------|------------|
| Framework | TanStack Start (React 19) |
| Roteamento | TanStack Router v1 (file-based) |
| Build | Vite 7 |
| Estilização | Tailwind CSS 4 + variáveis CSS custom |
| Banco | Netlify Database (PostgreSQL) |
| ORM | Drizzle ORM beta + Drizzle Kit beta |
| Validação | Zod |
| Gráficos | Chart.js + react-chartjs-2 |
| Ícones | Lucide React |
| Linguagem | TypeScript 5 |

## Estrutura de Diretórios

```
├── db/
│   ├── schema.ts            # Todas as tabelas (clients, products, orders, equipment, maintenance, exchanges...)
│   └── index.ts             # Cliente Drizzle com adapter netlify-db
├── drizzle.config.ts        # Migrations em netlify/database/migrations/
├── netlify/database/migrations/  # SQL gerado pelo drizzle-kit generate
├── src/
│   ├── components/
│   │   └── ui.tsx           # Layout, Sidebar, Card, Modal, Btn, Badge, StatCard, FormField, EmptyState
│   ├── server/              # Server functions (createServerFn do TanStack Start)
│   │   ├── clients.ts       # CRUD clientes
│   │   ├── products.ts      # CRUD produtos (calcula unitsPerPackage automaticamente)
│   │   ├── orders.ts        # Pedidos, itens, consumo semanal, lógica IA
│   │   ├── equipment.ts     # Equipamentos comodato e requisições
│   │   └── operations.ts    # Manutenções, trocas, devoluções
│   ├── routes/
│   │   ├── __root.tsx       # Shell HTML, meta tags, PWA manifest
│   │   ├── index.tsx        # Dashboard — KPIs + gráfico pedidos por dia
│   │   ├── clientes/
│   │   │   ├── index.tsx    # CRUD clientes com ciclos de entrega
│   │   │   └── consumo.tsx  # Grade consumo semanal (produto × dia × cliente)
│   │   ├── produtos/index.tsx
│   │   ├── pedidos/index.tsx      # Motor IA + gerador mensagem WhatsApp
│   │   ├── comodatos/index.tsx
│   │   ├── manutencao/index.tsx
│   │   ├── trocas/index.tsx
│   │   └── relatorios/index.tsx   # Gráficos + exportação CSV
│   └── styles.css           # Variáveis CSS tema Veneza + reset de inputs/tables
└── public/manifest.json     # PWA manifest
```

## Convenções

- **Tema**: fundo `#0a0a0a`, ouro `#d4a017`, superfície `#1a1a1a`, borda `#2a2a2a`
- **Server functions**: usar `createServerFn` — NÃO criar Netlify Functions separadas
- **Schema**: toda mudança em `db/schema.ts` requer `npx drizzle-kit generate`
- **Sem valores monetários**: exibir SOMENTE unidades, pacotes, quantidades
- **Códigos únicos**: tabela `sequence_counters` — prefixo + data + sequencial (ex: `PED-20260521-0001`)
- **Mobile-first**: sidebar colapsa em mobile via estado React

## Adicionando novos módulos

1. Adicionar tabelas em `db/schema.ts` + `npx drizzle-kit generate`
2. Criar server functions em `src/server/`
3. Criar rota em `src/routes/<modulo>/index.tsx`
4. Adicionar nav item em `src/components/ui.tsx` (array `navItems`)

## Atenção

- `generateCode()` está duplicado nos 3 arquivos de server — extrair para `src/server/utils.ts` se refatorar
- O `routeTree.gen.ts` é gerado automaticamente pelo TanStack Router plugin no build — não editar manualmente

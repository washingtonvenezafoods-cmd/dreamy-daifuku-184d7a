# Veneza Smart Order AI

ERP inteligente para a **Veneza Foods** — sistema completo de pedidos, consumo, comodatos, manutenção, relatórios e IA preditiva de demanda.

## Tecnologias

- **Framework**: TanStack Start (React 19, TypeScript)
- **Estilização**: Tailwind CSS v4 + estilos customizados
- **Banco de dados**: Netlify Database (PostgreSQL) com Drizzle ORM
- **ORM / Migrations**: Drizzle Kit (beta)
- **Gráficos**: Chart.js + react-chartjs-2
- **Ícones**: Lucide React
- **Validação**: Zod

## Como executar localmente

```bash
npm install
netlify dev
```

A aplicação estará disponível em `http://localhost:8888`.

## Módulos

| Módulo | Descrição |
|---|---|
| Dashboard | Visão geral com KPIs e alertas |
| Clientes | Cadastro com ciclos de entrega personalizados |
| Consumo Semanal | Grade de consumo por produto/dia por cliente |
| Produtos | Catálogo com cálculo automático de unidades/pacote |
| Pedidos | Motor IA de cálculo + gerador WhatsApp |
| Comodatos | Controle de equipamentos e requisições |
| Manutenção | Ordens de serviço com código único |
| Trocas/Dev. | Registro de trocas e devoluções |
| Relatórios | Análises, gráficos e exportação CSV |

## Códigos automáticos

Todas as operações geram códigos únicos no formato:
```
PED-20260521-0001  (pedidos)
REQ-20260521-0001  (requisições comodato)
MAN-20260521-0001  (manutenções)
TRO-20260521-0001  (trocas)
DEV-20260521-0001  (devoluções)
```

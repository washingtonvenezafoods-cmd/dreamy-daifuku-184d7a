import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Layout, Card, SectionHeader, Btn } from "../../components/ui";
import { getClients } from "../../server/clients";
import { getOrders } from "../../server/orders";
import { getMaintenance, getExchanges } from "../../server/operations";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export const Route = createFileRoute("/relatorios/")({
  component: RelatoriosPage,
});

function RelatoriosPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [maintenances, setMaintenances] = useState<any[]>([]);
  const [exchanges, setExchanges] = useState<any[]>([]);
  const [tab, setTab] = useState("orders");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    getClients().then(setClients);
    getOrders().then(setOrders);
    getMaintenance().then(setMaintenances);
    getExchanges().then(setExchanges);
  }, []);

  function exportCSV(data: any[], filename: string) {
    if (!data.length) return;
    const keys = Object.keys(data[0]);
    const csv = [keys.join(","), ...data.map((r) => keys.map((k) => JSON.stringify(r[k] ?? "")).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  const ordersByClient = orders.reduce((acc: Record<string, number>, row: any) => {
    const name = row.client?.name ?? "Desconhecido";
    acc[name] = (acc[name] ?? 0) + (row.order?.totalPackages ?? 0);
    return acc;
  }, {});
  const topClients = Object.entries(ordersByClient).sort(([, a], [, b]) => b - a).slice(0, 8);

  const exchangesByReason = exchanges.reduce((acc: Record<string, number>, row: any) => {
    const r = row.ex?.reason ?? "Outros";
    acc[r] = (acc[r] ?? 0) + 1;
    return acc;
  }, {});

  const maintByStatus = {
    open: maintenances.filter((m) => m.m?.status === "open").length,
    "in-progress": maintenances.filter((m) => m.m?.status === "in-progress").length,
    resolved: maintenances.filter((m) => m.m?.status === "resolved").length,
  };

  const GOLD_PALETTE = ["#d4a017", "#f0c040", "#b8860b", "#fbbf24", "#a16207", "#eab308", "#92400e", "#ca8a04"];

  const clientChart = {
    labels: topClients.map(([k]) => k.length > 16 ? k.slice(0, 16) + "…" : k),
    datasets: [{
      label: "Pacotes",
      data: topClients.map(([, v]) => v),
      backgroundColor: GOLD_PALETTE.map((c) => c + "99"),
      borderColor: GOLD_PALETTE,
      borderWidth: 1,
      borderRadius: 4,
    }],
  };

  const maintChart = {
    labels: ["Aberto", "Em andamento", "Resolvido"],
    datasets: [{
      data: [maintByStatus.open, maintByStatus["in-progress"], maintByStatus.resolved],
      backgroundColor: ["rgba(239,68,68,0.7)", "rgba(245,158,11,0.7)", "rgba(16,185,129,0.7)"],
      borderWidth: 0,
    }],
  };

  const exchChart = {
    labels: Object.keys(exchangesByReason),
    datasets: [{
      data: Object.values(exchangesByReason),
      backgroundColor: GOLD_PALETTE.map((c) => c + "aa"),
      borderWidth: 0,
    }],
  };

  const chartOpts: any = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: "#1a1a1a", titleColor: "#f8f6f0", bodyColor: "#9ca3af", borderColor: "#2a2a2a", borderWidth: 1 },
    },
    scales: {
      x: { grid: { color: "#2a2a2a" }, ticks: { color: "#6b7280", font: { size: 11 } } },
      y: { grid: { color: "#2a2a2a" }, ticks: { color: "#6b7280" } },
    },
  };

  const pieOpts: any = {
    responsive: true,
    plugins: { legend: { position: "bottom", labels: { color: "#9ca3af", font: { size: 11 } } } },
  };

  const TABS = [
    { id: "orders", label: "Pedidos" },
    { id: "maintenance", label: "Manutenção" },
    { id: "exchanges", label: "Trocas" },
    { id: "clients", label: "Clientes" },
  ];

  function exportOrders() {
    exportCSV(
      orders.map((r: any) => ({
        codigo: r.order?.code,
        cliente: r.client?.name,
        data_pedido: r.order?.orderDate,
        data_entrega: r.order?.deliveryDate,
        pacotes: r.order?.totalPackages,
        status: r.order?.status,
      })),
      "pedidos.csv"
    );
  }

  function exportMaint() {
    exportCSV(
      maintenances.map((r: any) => ({
        codigo: r.m?.code,
        cliente: r.client?.name,
        equipamento: r.eq?.name,
        problema: r.m?.problem,
        motivo: r.m?.reason,
        prioridade: r.m?.priority,
        status: r.m?.status,
      })),
      "manutencoes.csv"
    );
  }

  function exportExch() {
    exportCSV(
      exchanges.map((r: any) => ({
        codigo: r.ex?.code,
        tipo: r.ex?.exchangeType,
        cliente: r.client?.name,
        produto: r.product?.description,
        quantidade: r.ex?.quantity,
        motivo: r.ex?.reason,
        status: r.ex?.status,
      })),
      "trocas-devolucoes.csv"
    );
  }

  return (
    <Layout title="Relatórios">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-bold" style={{ color: "#f8f6f0", borderLeft: "3px solid #d4a017", paddingLeft: 12 }}>
          Relatórios e Análises
        </h2>
        <div className="flex gap-2">
          {tab === "orders" && <Btn variant="primary" size="sm" onClick={exportOrders}><Download size={14} /> Exportar CSV</Btn>}
          {tab === "maintenance" && <Btn variant="primary" size="sm" onClick={exportMaint}><Download size={14} /> Exportar CSV</Btn>}
          {tab === "exchanges" && <Btn variant="primary" size="sm" onClick={exportExch}><Download size={14} /> Exportar CSV</Btn>}
        </div>
      </div>

      <div className="flex gap-2 mb-5 flex-wrap">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              background: tab === t.id ? "rgba(212,160,23,0.15)" : "transparent",
              color: tab === t.id ? "#d4a017" : "#6b7280",
              border: tab === t.id ? "1px solid rgba(212,160,23,0.3)" : "1px solid transparent",
              padding: "6px 16px", borderRadius: 8, fontSize: 13, fontWeight: 600,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "orders" && mounted && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-4">
            <Card><div className="text-xs uppercase tracking-wider mb-1" style={{ color: "#6b7280" }}>Total Pedidos</div><div className="text-3xl font-bold" style={{ color: "#f8f6f0" }}>{orders.length}</div></Card>
            <Card><div className="text-xs uppercase tracking-wider mb-1" style={{ color: "#6b7280" }}>Entregues</div><div className="text-3xl font-bold" style={{ color: "#10b981" }}>{orders.filter((o) => o.order?.status === "delivered").length}</div></Card>
            <Card><div className="text-xs uppercase tracking-wider mb-1" style={{ color: "#6b7280" }}>Total Pacotes</div><div className="text-3xl font-bold" style={{ color: "#d4a017" }}>{orders.reduce((s, o) => s + (o.order?.totalPackages ?? 0), 0)}</div></Card>
          </div>
          <Card>
            <div className="text-sm font-semibold mb-4" style={{ color: "#9ca3af" }}>Top Clientes por Pacotes</div>
            {topClients.length > 0 ? <Bar data={clientChart} options={chartOpts} height={100} /> : <div className="text-center py-8 text-sm" style={{ color: "#6b7280" }}>Sem dados</div>}
          </Card>
        </div>
      )}

      {tab === "maintenance" && mounted && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-4">
            <Card><div className="text-xs uppercase tracking-wider mb-1" style={{ color: "#6b7280" }}>Total O.S.</div><div className="text-3xl font-bold" style={{ color: "#f8f6f0" }}>{maintenances.length}</div></Card>
            <Card><div className="text-xs uppercase tracking-wider mb-1" style={{ color: "#6b7280" }}>Abertas</div><div className="text-3xl font-bold" style={{ color: "#ef4444" }}>{maintByStatus.open}</div></Card>
            <Card><div className="text-xs uppercase tracking-wider mb-1" style={{ color: "#6b7280" }}>Resolvidas</div><div className="text-3xl font-bold" style={{ color: "#10b981" }}>{maintByStatus.resolved}</div></Card>
          </div>
          <div style={{ maxWidth: 400, background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 12, padding: 20 }}>
            <div className="text-sm font-semibold mb-4" style={{ color: "#9ca3af" }}>Status das Ordens</div>
            <Doughnut data={maintChart} options={pieOpts} />
          </div>
        </div>
      )}

      {tab === "exchanges" && mounted && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-4">
            <Card><div className="text-xs uppercase tracking-wider mb-1" style={{ color: "#6b7280" }}>Total Registros</div><div className="text-3xl font-bold" style={{ color: "#f8f6f0" }}>{exchanges.length}</div></Card>
            <Card><div className="text-xs uppercase tracking-wider mb-1" style={{ color: "#6b7280" }}>Trocas</div><div className="text-3xl font-bold" style={{ color: "#f59e0b" }}>{exchanges.filter((e) => e.ex?.exchangeType === "exchange").length}</div></Card>
            <Card><div className="text-xs uppercase tracking-wider mb-1" style={{ color: "#6b7280" }}>Devoluções</div><div className="text-3xl font-bold" style={{ color: "#3b82f6" }}>{exchanges.filter((e) => e.ex?.exchangeType === "return").length}</div></Card>
          </div>
          {Object.keys(exchangesByReason).length > 0 && (
            <div style={{ maxWidth: 400, background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 12, padding: 20 }}>
              <div className="text-sm font-semibold mb-4" style={{ color: "#9ca3af" }}>Motivos</div>
              <Doughnut data={exchChart} options={pieOpts} />
            </div>
          )}
        </div>
      )}

      {tab === "clients" && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-4">
            <Card><div className="text-xs uppercase tracking-wider mb-1" style={{ color: "#6b7280" }}>Total Clientes</div><div className="text-3xl font-bold" style={{ color: "#f8f6f0" }}>{clients.length}</div></Card>
            <Card><div className="text-xs uppercase tracking-wider mb-1" style={{ color: "#6b7280" }}>Ativos</div><div className="text-3xl font-bold" style={{ color: "#10b981" }}>{clients.filter((c) => c.active).length}</div></Card>
            <Card><div className="text-xs uppercase tracking-wider mb-1" style={{ color: "#6b7280" }}>Inativos</div><div className="text-3xl font-bold" style={{ color: "#6b7280" }}>{clients.filter((c) => !c.active).length}</div></Card>
          </div>
          <Card>
            <div className="text-sm font-semibold mb-4" style={{ color: "#9ca3af" }}>Lista de Clientes</div>
            <div className="overflow-x-auto">
              <table>
                <thead><tr><th>Nome</th><th>Região</th><th>Ciclo</th><th>Pedidos</th><th>Status</th></tr></thead>
                <tbody>
                  {clients.map((c: any) => {
                    const clientOrders = orders.filter((o: any) => o.client?.id === c.id || o.order?.clientId === c.id).length;
                    return (
                      <tr key={c.id}>
                        <td style={{ fontWeight: 500, color: "#f8f6f0" }}>{c.name}</td>
                        <td style={{ color: "#9ca3af" }}>{c.region || "—"}</td>
                        <td style={{ color: "#9ca3af" }}>{c.cycleType === "weekly" ? "Semanal" : c.cycleType === "biweekly" ? "Quinzenal" : `${c.cycleDays}d`}</td>
                        <td style={{ color: "#d4a017", fontWeight: 600 }}>{clientOrders}</td>
                        <td>
                          <span style={{
                            background: c.active ? "rgba(16,185,129,0.15)" : "rgba(107,114,128,0.15)",
                            color: c.active ? "#10b981" : "#9ca3af",
                            padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600
                          }}>
                            {c.active ? "Ativo" : "Inativo"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </Layout>
  );
}

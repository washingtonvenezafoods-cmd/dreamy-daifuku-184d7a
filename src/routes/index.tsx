import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Users, ShoppingCart, Wrench, ArrowLeftRight, AlertTriangle,
} from "lucide-react";
import { Layout, Card, StatCard, SectionHeader } from "../components/ui";
import { getClients } from "../server/clients";
import { getOrders } from "../server/orders";
import { getMaintenance, getExchanges } from "../server/operations";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement,
  Title, Tooltip, Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export const Route = createFileRoute("/")({
  component: DashboardPage,
});

function DashboardPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [maintenances, setMaintenances] = useState<any[]>([]);
  const [exchanges, setExchanges] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    getClients().then(setClients);
    getOrders().then(setOrders);
    getMaintenance().then(setMaintenances);
    getExchanges().then(setExchanges);
  }, []);

  const activeClients = clients.filter((c) => c.active).length;
  const pendingOrders = orders.filter((o) => o.order?.status === "pending").length;
  const openMaint = maintenances.filter((m) => m.m?.status === "open").length;
  const pendingExchanges = exchanges.filter((e) => e.ex?.status === "pending").length;

  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const ordersByDay = weekDays.map((_, i) =>
    orders.filter((o) => o.order?.orderDate && new Date(o.order.orderDate + "T00:00:00").getDay() === i).length
  );

  const chartData = {
    labels: weekDays,
    datasets: [{
      label: "Pedidos",
      data: ordersByDay,
      backgroundColor: "rgba(212,160,23,0.6)",
      borderColor: "#d4a017",
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  const chartOptions: any = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#1a1a1a", titleColor: "#f8f6f0",
        bodyColor: "#9ca3af", borderColor: "#2a2a2a", borderWidth: 1,
      },
    },
    scales: {
      x: { grid: { color: "#2a2a2a" }, ticks: { color: "#6b7280" } },
      y: { grid: { color: "#2a2a2a" }, ticks: { color: "#6b7280", stepSize: 1 } },
    },
  };

  const recentOrders = orders.slice(0, 6);

  const statusMap: Record<string, { label: string; color: string; bg: string }> = {
    pending: { label: "Pendente", color: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
    confirmed: { label: "Confirmado", color: "#3b82f6", bg: "rgba(59,130,246,0.15)" },
    delivered: { label: "Entregue", color: "#10b981", bg: "rgba(16,185,129,0.15)" },
    cancelled: { label: "Cancelado", color: "#ef4444", bg: "rgba(239,68,68,0.15)" },
  };

  return (
    <Layout title="Dashboard">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Clientes Ativos" value={activeClients} icon={Users} />
        <StatCard title="Pedidos Pendentes" value={pendingOrders} icon={ShoppingCart} color="#3b82f6" />
        <StatCard title="Manutenções Abertas" value={openMaint} icon={Wrench} color="#ef4444" />
        <StatCard title="Trocas Pendentes" value={pendingExchanges} icon={ArrowLeftRight} color="#f59e0b" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <Card className="lg:col-span-2">
          <SectionHeader title="Pedidos por Dia da Semana" />
          {mounted && <Bar data={chartData} options={chartOptions} height={120} />}
        </Card>

        <Card>
          <SectionHeader title="Alertas do Sistema" />
          <div className="space-y-3">
            {openMaint > 0 && (
              <AlertItem icon={Wrench} color="#ef4444" title="Manutenções Abertas" desc={`${openMaint} equipamento(s) aguardando`} />
            )}
            {pendingOrders > 0 && (
              <AlertItem icon={ShoppingCart} color="#3b82f6" title="Pedidos Pendentes" desc={`${pendingOrders} pedido(s) para confirmar`} />
            )}
            {pendingExchanges > 0 && (
              <AlertItem icon={ArrowLeftRight} color="#f59e0b" title="Trocas Pendentes" desc={`${pendingExchanges} troca(s) a resolver`} />
            )}
            {openMaint === 0 && pendingOrders === 0 && pendingExchanges === 0 && (
              <div className="text-sm text-center py-6" style={{ color: "#6b7280" }}>✓ Tudo em dia!</div>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <SectionHeader title="Pedidos Recentes" />
        {recentOrders.length === 0 ? (
          <div className="text-sm text-center py-10" style={{ color: "#6b7280" }}>Nenhum pedido registrado ainda</div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead><tr>
                <th>Código</th><th>Cliente</th><th>Data Pedido</th><th>Entrega</th><th>Pacotes</th><th>Status</th>
              </tr></thead>
              <tbody>
                {recentOrders.map((row: any) => {
                  const s = statusMap[row.order?.status] ?? { label: row.order?.status, color: "#9ca3af", bg: "rgba(107,114,128,0.15)" };
                  return (
                    <tr key={row.order?.id}>
                      <td><span style={{ color: "#d4a017", fontFamily: "monospace", fontSize: 12 }}>{row.order?.code}</span></td>
                      <td style={{ color: "#f8f6f0", fontWeight: 500 }}>{row.client?.name}</td>
                      <td style={{ color: "#9ca3af" }}>{row.order?.orderDate}</td>
                      <td style={{ color: "#9ca3af" }}>{row.order?.deliveryDate ?? "—"}</td>
                      <td style={{ color: "#f8f6f0", fontWeight: 600 }}>{row.order?.totalPackages}</td>
                      <td><span style={{ background: s.bg, color: s.color, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{s.label}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </Layout>
  );
}

function AlertItem({ icon: Icon, color, title, desc }: { icon: any; color: string; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg" style={{ background: `${color}14`, border: `1px solid ${color}26` }}>
      <Icon size={15} style={{ color, flexShrink: 0, marginTop: 2 }} />
      <div>
        <div className="text-sm font-medium" style={{ color }}>{title}</div>
        <div className="text-xs mt-0.5" style={{ color: "#9ca3af" }}>{desc}</div>
      </div>
    </div>
  );
}

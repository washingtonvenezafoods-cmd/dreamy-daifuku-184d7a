import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Save, TrendingUp } from "lucide-react";
import { Layout, Card, SectionHeader, Btn, FormField } from "../../components/ui";
import { getClients } from "../../server/clients";
import { getProducts } from "../../server/products";
import { getClientConsumption, upsertConsumption } from "../../server/orders";

export const Route = createFileRoute("/clientes/consumo")({
  component: ConsumoPage,
});

const DAYS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

function ConsumoPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [clientId, setClientId] = useState(0);
  const [consumption, setConsumption] = useState<any[]>([]);
  const [grid, setGrid] = useState<Record<string, Record<string, number>>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getClients().then(setClients);
    getProducts().then(setProducts);
  }, []);

  async function loadConsumption(id: number) {
    const data = await getClientConsumption(id);
    setConsumption(data);
    const g: Record<string, Record<string, number>> = {};
    for (const day of DAYS) {
      g[day] = {};
      for (const p of products) {
        const match = data.find((d: any) => d.consumption?.dayOfWeek === day && d.consumption?.productId === p.id);
        g[day][p.id] = match?.consumption?.quantityUnits ?? 0;
      }
    }
    setGrid(g);
  }

  function setVal(day: string, productId: number, val: number) {
    setGrid((g) => ({ ...g, [day]: { ...g[day], [productId]: val } }));
  }

  async function save() {
    setSaving(true);
    try {
      for (const day of DAYS) {
        for (const p of products) {
          const qty = grid[day]?.[p.id] ?? 0;
          if (qty > 0) {
            await upsertConsumption({ clientId, productId: p.id, dayOfWeek: day, quantityUnits: qty });
          }
        }
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally { setSaving(false); }
  }

  const totalByProduct = products.map((p) => ({
    product: p,
    total: DAYS.reduce((s, d) => s + (grid[d]?.[p.id] ?? 0), 0),
    avg: DAYS.reduce((s, d) => s + (grid[d]?.[p.id] ?? 0), 0) / 7,
  })).filter((x) => x.total > 0);

  return (
    <Layout title="Consumo Semanal por Cliente">
      <SectionHeader title="Consumo Semanal">
        {clientId > 0 && (
          <Btn variant="gold" onClick={save} disabled={saving}>
            <Save size={14} /> {saved ? "Salvo!" : saving ? "Salvando..." : "Salvar Consumo"}
          </Btn>
        )}
      </SectionHeader>

      <Card className="mb-5">
        <FormField label="Selecionar Cliente">
          <select value={clientId} onChange={(e) => { const id = Number(e.target.value); setClientId(id); if (id) loadConsumption(id); }}>
            <option value={0}>Escolha um cliente...</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </FormField>
      </Card>

      {clientId > 0 && (
        <>
          <div className="mb-5 overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th style={{ minWidth: 200 }}>Produto</th>
                  {DAYS.map((d) => <th key={d} style={{ minWidth: 80, textAlign: "center" }}>{d}</th>)}
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td style={{ color: "#f8f6f0", fontWeight: 500, whiteSpace: "nowrap" }}>
                      <div>{p.description}</div>
                      <div style={{ fontSize: 11, color: "#6b7280" }}>{p.category}</div>
                    </td>
                    {DAYS.map((day) => (
                      <td key={day} style={{ padding: "6px 8px" }}>
                        <input
                          type="number"
                          min={0}
                          value={grid[day]?.[p.id] ?? 0}
                          onChange={(e) => setVal(day, p.id, Number(e.target.value))}
                          style={{ width: 70, textAlign: "center", padding: "4px 6px" }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalByProduct.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={16} style={{ color: "#d4a017" }} />
                <span className="text-sm font-semibold" style={{ color: "#9ca3af" }}>Resumo de Consumo</span>
              </div>
              <div className="overflow-x-auto">
                <table>
                  <thead><tr><th>Produto</th><th style={{ textAlign: "right" }}>Total Semanal (un)</th><th style={{ textAlign: "right" }}>Média/Dia</th></tr></thead>
                  <tbody>
                    {totalByProduct.map(({ product, total, avg }) => (
                      <tr key={product.id}>
                        <td style={{ color: "#f8f6f0" }}>{product.description}</td>
                        <td style={{ textAlign: "right", color: "#d4a017", fontWeight: 700 }}>{total}</td>
                        <td style={{ textAlign: "right", color: "#9ca3af" }}>{avg.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </Layout>
  );
}

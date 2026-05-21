import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, ArrowLeftRight } from "lucide-react";
import { Layout, Card, SectionHeader, Btn, Modal, FormField, EmptyState } from "../../components/ui";
import { getExchanges, createExchange, updateExchangeStatus } from "../../server/operations";
import { getClients } from "../../server/clients";
import { getProducts } from "../../server/products";

export const Route = createFileRoute("/trocas/")({
  component: TrocasPage,
});

const REASONS = ["Quebra", "Fermentação", "Vencido", "Avaria", "Erro separação", "Recusa cliente"];

function TrocasPage() {
  const [items, setItems] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [tab, setTab] = useState<"all" | "exchange" | "return">("all");
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    clientId: 0, productId: 0, quantity: 1, reason: REASONS[0],
    authorizedBy: "", notes: "", exchangeType: "exchange",
  });

  const load = () => getExchanges().then(setItems);
  useEffect(() => {
    load();
    getClients().then(setClients);
    getProducts().then(setProducts);
  }, []);

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  async function save() {
    setSaving(true);
    try { await createExchange(form); await load(); setModal(false); }
    finally { setSaving(false); }
  }

  const filtered = items.filter((i) =>
    tab === "all" ? true : i.ex?.exchangeType === tab
  );

  const typeStyle: Record<string, { label: string; color: string; bg: string }> = {
    exchange: { label: "Troca", color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
    return: { label: "Devolução", color: "#3b82f6", bg: "rgba(59,130,246,0.12)" },
  };

  return (
    <Layout title="Trocas e Devoluções">
      <SectionHeader title="Trocas e Devoluções">
        <Btn variant="gold" onClick={() => { setForm({ clientId: 0, productId: 0, quantity: 1, reason: REASONS[0], authorizedBy: "", notes: "", exchangeType: "exchange" }); setModal(true); }}>
          <Plus size={15} /> Registrar
        </Btn>
      </SectionHeader>

      <div className="flex gap-2 mb-5">
        {(["all", "exchange", "return"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              background: tab === t ? "rgba(212,160,23,0.15)" : "transparent",
              color: tab === t ? "#d4a017" : "#6b7280",
              border: tab === t ? "1px solid rgba(212,160,23,0.3)" : "1px solid transparent",
              padding: "6px 16px", borderRadius: 8, fontSize: 13, fontWeight: 600,
            }}
          >
            {t === "all" ? "Todos" : t === "exchange" ? "Trocas" : "Devoluções"}
          </button>
        ))}
      </div>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={ArrowLeftRight} message="Nenhum registro encontrado" />
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead><tr>
                <th>Código</th><th>Tipo</th><th>Cliente</th><th>Produto</th>
                <th>Qtd</th><th>Motivo</th><th>Autorizado</th><th>Status</th>
              </tr></thead>
              <tbody>
                {filtered.map((row: any) => {
                  const ts = typeStyle[row.ex?.exchangeType] ?? typeStyle.exchange;
                  return (
                    <tr key={row.ex?.id}>
                      <td><span style={{ color: "#d4a017", fontFamily: "monospace", fontSize: 12 }}>{row.ex?.code}</span></td>
                      <td><span style={{ background: ts.bg, color: ts.color, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{ts.label}</span></td>
                      <td style={{ fontWeight: 500, color: "#f8f6f0" }}>{row.client?.name}</td>
                      <td style={{ color: "#9ca3af" }}>{row.product?.description}</td>
                      <td style={{ color: "#f8f6f0" }}>{row.ex?.quantity}</td>
                      <td style={{ color: "#9ca3af", fontSize: 12 }}>{row.ex?.reason}</td>
                      <td style={{ color: "#9ca3af", fontSize: 12 }}>{row.ex?.authorizedBy || "—"}</td>
                      <td>
                        <select
                          value={row.ex?.status}
                          onChange={async (e) => { await updateExchangeStatus({ id: row.ex.id, status: e.target.value }); load(); }}
                          style={{ width: "auto", padding: "3px 8px", fontSize: 12 }}
                        >
                          <option value="pending">Pendente</option>
                          <option value="in-progress">Em andamento</option>
                          <option value="resolved">Resolvido</option>
                          <option value="cancelled">Cancelado</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title="Registrar Troca / Devolução">
        <div className="space-y-4">
          <div className="flex gap-3">
            {["exchange", "return"].map((t) => (
              <button
                key={t}
                onClick={() => set("exchangeType", t)}
                style={{
                  flex: 1, padding: "10px", borderRadius: 8, fontWeight: 600, fontSize: 14,
                  background: form.exchangeType === t ? "rgba(212,160,23,0.15)" : "#111",
                  color: form.exchangeType === t ? "#d4a017" : "#6b7280",
                  border: form.exchangeType === t ? "1px solid rgba(212,160,23,0.3)" : "1px solid #2a2a2a",
                }}
              >
                {t === "exchange" ? "Troca" : "Devolução"}
              </button>
            ))}
          </div>
          <FormField label="Cliente *">
            <select value={form.clientId} onChange={(e) => set("clientId", Number(e.target.value))}>
              <option value={0}>Selecione...</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </FormField>
          <FormField label="Produto *">
            <select value={form.productId} onChange={(e) => set("productId", Number(e.target.value))}>
              <option value={0}>Selecione...</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.description}</option>)}
            </select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Quantidade (un)">
              <input type="number" min={1} value={form.quantity} onChange={(e) => set("quantity", Number(e.target.value))} />
            </FormField>
            <FormField label="Motivo">
              <select value={form.reason} onChange={(e) => set("reason", e.target.value)}>
                {REASONS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </FormField>
          </div>
          <FormField label="Autorizado por">
            <input value={form.authorizedBy} onChange={(e) => set("authorizedBy", e.target.value)} placeholder="Nome do supervisor" />
          </FormField>
          <FormField label="Observações">
            <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} style={{ resize: "none" }} />
          </FormField>
          <div className="flex gap-3 pt-2">
            <Btn variant="gold" onClick={save} disabled={saving || !form.clientId || !form.productId}>
              {saving ? "Salvando..." : "Registrar"}
            </Btn>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancelar</Btn>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}

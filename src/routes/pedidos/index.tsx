import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Search, ShoppingCart, MessageCircle, Copy, Check } from "lucide-react";
import { Layout, Card, SectionHeader, Btn, Modal, FormField, EmptyState } from "../../components/ui";
import { getOrders, createOrder, updateOrderStatus, getClientConsumption } from "../../server/orders";
import { getClients } from "../../server/clients";
import { getProducts } from "../../server/products";

export const Route = createFileRoute("/pedidos/")({
  component: PedidosPage,
});

function PedidosPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [whatsModal, setWhatsModal] = useState(false);
  const [whatsText, setWhatsText] = useState("");
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    clientId: 0, orderDate: new Date().toISOString().slice(0, 10),
    deliveryDate: "", notes: "",
    items: [] as { productId: number; quantityUnits: number; quantityPackages: number; currentStock: number; predictedConsumption: number }[],
  });
  const [consumption, setConsumption] = useState<any[]>([]);

  const load = () => getOrders().then(setOrders);
  useEffect(() => {
    load();
    getClients().then(setClients);
    getProducts().then(setProducts);
  }, []);

  const filtered = orders.filter((o) =>
    o.client?.name?.toLowerCase().includes(search.toLowerCase()) ||
    o.order?.code?.toLowerCase().includes(search.toLowerCase())
  );

  async function selectClient(clientId: number) {
    setForm((f) => ({ ...f, clientId, items: [] }));
    if (clientId) {
      const data = await getClientConsumption(clientId);
      setConsumption(data);
    }
  }

  function addItem() {
    setForm((f) => ({
      ...f,
      items: [...f.items, { productId: 0, quantityUnits: 0, quantityPackages: 0, currentStock: 0, predictedConsumption: 0 }],
    }));
  }

  function removeItem(i: number) {
    setForm((f) => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));
  }

  function updateItem(i: number, k: string, v: any) {
    setForm((f) => {
      const items = [...f.items];
      items[i] = { ...items[i], [k]: v };
      if (k === "quantityUnits" || k === "productId") {
        const prod = products.find((p) => p.id === (k === "productId" ? Number(v) : items[i].productId));
        const units = k === "quantityUnits" ? Number(v) : items[i].quantityUnits;
        if (prod && prod.unitsPerPackage) {
          items[i].quantityPackages = Math.ceil(units / prod.unitsPerPackage);
        }
      }
      return { ...f, items };
    });
  }

  function autoCalculate(i: number) {
    const item = form.items[i];
    const prod = products.find((p) => p.id === item.productId);
    if (!prod) return;
    const client = clients.find((c) => c.id === form.clientId);
    if (!client) return;
    const cycleDays = client.cycleDays || 7;
    const dailyAvg = consumption
      .filter((c) => c.consumption?.productId === item.productId)
      .reduce((s: number, c: any) => s + (c.consumption?.quantityUnits || 0), 0) / 7;
    const predicted = Math.round(dailyAvg * cycleDays);
    const needed = Math.max(0, predicted - item.currentStock);
    const packs = prod.unitsPerPackage ? Math.ceil(needed / prod.unitsPerPackage) : needed;
    const items = [...form.items];
    items[i] = { ...items[i], predictedConsumption: predicted, quantityUnits: needed, quantityPackages: packs };
    setForm((f) => ({ ...f, items }));
  }

  async function save() {
    if (!form.clientId || form.items.length === 0) return;
    setSaving(true);
    try {
      await createOrder(form);
      await load();
      setModal(false);
      setForm({ clientId: 0, orderDate: new Date().toISOString().slice(0, 10), deliveryDate: "", notes: "", items: [] });
    } finally { setSaving(false); }
  }

  function generateWhatsApp(row: any) {
    const client = row.client;
    const items = row.items ?? [];
    let text = `Bom dia!\n\nPedido ${client?.name}\n`;
    if (row.order?.deliveryDate) text += `Entrega: ${row.order.deliveryDate}\n`;
    text += "\n";
    items.forEach((it: any) => {
      if (it.item?.quantityPackages > 0) {
        text += `${it.item.quantityPackages} Pc ${it.product?.description}\n`;
      }
    });
    text += `\nTotal: ${row.order?.totalPackages} pacotes`;
    setWhatsText(text);
    setWhatsModal(true);
  }

  function copyText() {
    navigator.clipboard.writeText(whatsText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const statusMap: Record<string, string> = {
    pending: "Pendente", confirmed: "Confirmado", delivered: "Entregue", cancelled: "Cancelado"
  };

  return (
    <Layout title="Pedidos">
      <SectionHeader title="Pedidos">
        <Btn variant="gold" onClick={() => { setModal(true); setForm({ clientId: 0, orderDate: new Date().toISOString().slice(0, 10), deliveryDate: "", notes: "", items: [] }); }}>
          <Plus size={15} /> Novo Pedido
        </Btn>
      </SectionHeader>

      <Card>
        <div className="mb-4 relative">
          <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
          <input placeholder="Buscar por código ou cliente..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 32 }} />
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={ShoppingCart} message="Nenhum pedido encontrado" />
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead><tr><th>Código</th><th>Cliente</th><th>Data Pedido</th><th>Entrega</th><th>Pacotes</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {filtered.map((row: any) => (
                  <tr key={row.order?.id}>
                    <td><span style={{ color: "#d4a017", fontFamily: "monospace", fontSize: 12 }}>{row.order?.code}</span></td>
                    <td style={{ color: "#f8f6f0", fontWeight: 500 }}>{row.client?.name}</td>
                    <td style={{ color: "#9ca3af" }}>{row.order?.orderDate}</td>
                    <td style={{ color: "#9ca3af" }}>{row.order?.deliveryDate || "—"}</td>
                    <td style={{ color: "#f8f6f0", fontWeight: 600 }}>{row.order?.totalPackages}</td>
                    <td>
                      <select
                        value={row.order?.status}
                        onChange={async (e) => { await updateOrderStatus({ id: row.order.id, status: e.target.value }); load(); }}
                        style={{ width: "auto", padding: "3px 8px", fontSize: 12 }}
                      >
                        {Object.entries(statusMap).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </td>
                    <td>
                      <button onClick={() => generateWhatsApp(row)} style={{ background: "transparent", color: "#25d366", padding: 4, borderRadius: 6 }}>
                        <MessageCircle size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* New Order Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Novo Pedido — IA de Cálculo">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <FormField label="Cliente *">
                <select value={form.clientId} onChange={(e) => selectClient(Number(e.target.value))}>
                  <option value={0}>Selecione...</option>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </FormField>
            </div>
            <FormField label="Data do Pedido">
              <input type="date" value={form.orderDate} onChange={(e) => setForm((f) => ({ ...f, orderDate: e.target.value }))} />
            </FormField>
            <FormField label="Data de Entrega">
              <input type="date" value={form.deliveryDate} onChange={(e) => setForm((f) => ({ ...f, deliveryDate: e.target.value }))} />
            </FormField>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium" style={{ color: "#9ca3af" }}>Itens do Pedido</span>
              <Btn variant="primary" size="sm" onClick={addItem}><Plus size={12} /> Adicionar</Btn>
            </div>
            <div className="space-y-3">
              {form.items.map((item, i) => {
                const prod = products.find((p) => p.id === item.productId);
                return (
                  <div key={i} className="p-3 rounded-lg space-y-2" style={{ background: "#111", border: "1px solid #2a2a2a" }}>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="col-span-2">
                        <select value={item.productId} onChange={(e) => updateItem(i, "productId", Number(e.target.value))} style={{ fontSize: 13 }}>
                          <option value={0}>Produto...</option>
                          {products.map((p) => <option key={p.id} value={p.id}>{p.description}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: 11, color: "#6b7280" }}>Estoque atual (un)</label>
                        <input type="number" value={item.currentStock} onChange={(e) => updateItem(i, "currentStock", Number(e.target.value))} min={0} style={{ marginTop: 4 }} />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, color: "#6b7280" }}>
                          Qtd. Unidades
                          {item.productId > 0 && (
                            <button onClick={() => autoCalculate(i)} style={{ marginLeft: 6, background: "transparent", color: "#d4a017", padding: "0 4px", fontSize: 11 }}>
                              IA
                            </button>
                          )}
                        </label>
                        <input type="number" value={item.quantityUnits} onChange={(e) => updateItem(i, "quantityUnits", Number(e.target.value))} min={0} style={{ marginTop: 4 }} />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, color: "#6b7280" }}>Pacotes</label>
                        <div style={{ marginTop: 4, padding: "8px 12px", background: "rgba(212,160,23,0.08)", borderRadius: 8, fontWeight: 700, color: "#d4a017" }}>
                          {item.quantityPackages}
                          {prod?.unitsPerPackage ? <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 400 }}> × {prod.unitsPerPackage}un</span> : null}
                        </div>
                      </div>
                      <div className="flex items-end">
                        <button onClick={() => removeItem(i)} style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", padding: "6px 10px", borderRadius: 6, fontSize: 12 }}>
                          Remover
                        </button>
                      </div>
                    </div>
                    {item.predictedConsumption > 0 && (
                      <div style={{ fontSize: 11, color: "#6b7280" }}>
                        IA: consumo previsto {item.predictedConsumption} unidades
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <FormField label="Observações">
            <textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} rows={2} style={{ resize: "none" }} />
          </FormField>

          <div className="flex gap-3 pt-2">
            <Btn variant="gold" onClick={save} disabled={saving || !form.clientId || form.items.length === 0}>
              {saving ? "Criando..." : "Criar Pedido"}
            </Btn>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancelar</Btn>
          </div>
        </div>
      </Modal>

      {/* WhatsApp Modal */}
      <Modal open={whatsModal} onClose={() => setWhatsModal(false)} title="Mensagem WhatsApp">
        <div>
          <textarea
            value={whatsText}
            onChange={(e) => setWhatsText(e.target.value)}
            rows={12}
            style={{ fontFamily: "monospace", resize: "none", fontSize: 13, lineHeight: 1.6 }}
          />
          <div className="flex gap-3 mt-4">
            <Btn variant="gold" onClick={copyText}>
              {copied ? <><Check size={14} /> Copiado!</> : <><Copy size={14} /> Copiar</>}
            </Btn>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(whatsText)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                background: "#25d366", color: "#fff", padding: "8px 16px",
                borderRadius: 8, fontSize: 14, fontWeight: 600,
                display: "inline-flex", alignItems: "center", gap: 6, textDecoration: "none"
              }}
            >
              <MessageCircle size={14} /> Abrir WhatsApp
            </a>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}

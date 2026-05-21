import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Settings } from "lucide-react";
import { Layout, Card, SectionHeader, Btn, Modal, FormField, EmptyState } from "../../components/ui";
import { getEquipment, createEquipment, getEquipmentRequests, createEquipmentRequest, updateRequestStatus } from "../../server/equipment";
import { getClients } from "../../server/clients";

export const Route = createFileRoute("/comodatos/")({
  component: ComodatosPage,
});

const DEFAULT_EQUIPMENT = [
  "Freezer", "Forno 5 telas", "Forno 8 telas", "Forno gás", "Forno elétrico",
  "Esteira pão francês", "Forma pão doce média", "Forma pão doce master",
  "Cesto alumínio", "Cesto vime", "Luvas padeiro", "Faca pão"
];

function ComodatosPage() {
  const [equipment, setEquipment] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [tab, setTab] = useState<"requests" | "equipment">("requests");
  const [modal, setModal] = useState(false);
  const [eqModal, setEqModal] = useState(false);
  const [form, setForm] = useState({ clientId: 0, equipmentId: 0, quantity: 1, requestType: "new", notes: "" });
  const [eqForm, setEqForm] = useState({ name: "", category: "", description: "", totalQuantity: 1 });
  const [saving, setSaving] = useState(false);

  const load = () => {
    getEquipment().then(setEquipment);
    getEquipmentRequests().then(setRequests);
    getClients().then(setClients);
  };
  useEffect(() => { load(); }, []);

  async function saveRequest() {
    setSaving(true);
    try { await createEquipmentRequest(form); await load(); setModal(false); }
    finally { setSaving(false); }
  }

  async function saveEquipment() {
    setSaving(true);
    try { await createEquipment(eqForm); await load(); setEqModal(false); }
    finally { setSaving(false); }
  }

  async function initDefault() {
    for (const name of DEFAULT_EQUIPMENT) {
      if (!equipment.find((e) => e.name === name)) {
        await createEquipment({ name, category: "Comodato" });
      }
    }
    await load();
  }

  return (
    <Layout title="Comodatos">
      <div className="flex gap-3 items-center mb-5">
        <SectionHeader title="Comodatos" />
        <div className="ml-auto flex gap-2">
          <Btn variant="secondary" size="sm" onClick={initDefault}>Inicializar equipamentos</Btn>
          <Btn variant="primary" size="sm" onClick={() => setEqModal(true)}><Plus size={14} /> Equipamento</Btn>
          <Btn variant="gold" onClick={() => setModal(true)}><Plus size={15} /> Nova Requisição</Btn>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        {(["requests", "equipment"] as const).map((t) => (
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
            {t === "requests" ? "Requisições" : "Equipamentos"}
          </button>
        ))}
      </div>

      {tab === "requests" && (
        <Card>
          {requests.length === 0 ? (
            <EmptyState icon={Settings} message="Nenhuma requisição registrada" />
          ) : (
            <div className="overflow-x-auto">
              <table>
                <thead><tr><th>Código</th><th>Cliente</th><th>Equipamento</th><th>Qtd</th><th>Tipo</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {requests.map((row: any) => (
                    <tr key={row.req?.id}>
                      <td><span style={{ color: "#d4a017", fontFamily: "monospace", fontSize: 12 }}>{row.req?.code}</span></td>
                      <td style={{ fontWeight: 500, color: "#f8f6f0" }}>{row.client?.name}</td>
                      <td style={{ color: "#9ca3af" }}>{row.eq?.name}</td>
                      <td style={{ color: "#f8f6f0" }}>{row.req?.quantity}</td>
                      <td style={{ fontSize: 12, color: "#6b7280" }}>
                        {row.req?.requestType === "new" ? "Novo" : row.req?.requestType === "replacement" ? "Substituição" : "Ampliação"}
                      </td>
                      <td>
                        <select
                          value={row.req?.status}
                          onChange={async (e) => { await updateRequestStatus({ id: row.req.id, status: e.target.value }); load(); }}
                          style={{ width: "auto", padding: "3px 8px", fontSize: 12 }}
                        >
                          <option value="pending">Pendente</option>
                          <option value="in-progress">Em andamento</option>
                          <option value="resolved">Resolvido</option>
                          <option value="cancelled">Cancelado</option>
                        </select>
                      </td>
                      <td></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {tab === "equipment" && (
        <Card>
          {equipment.length === 0 ? (
            <EmptyState icon={Settings} message="Nenhum equipamento cadastrado" />
          ) : (
            <div className="overflow-x-auto">
              <table>
                <thead><tr><th>Nome</th><th>Categoria</th><th>Descrição</th><th>Qtd Total</th></tr></thead>
                <tbody>
                  {equipment.map((e: any) => (
                    <tr key={e.id}>
                      <td style={{ fontWeight: 600, color: "#f8f6f0" }}>{e.name}</td>
                      <td style={{ color: "#9ca3af" }}>{e.category || "—"}</td>
                      <td style={{ color: "#9ca3af" }}>{e.description || "—"}</td>
                      <td style={{ color: "#f8f6f0" }}>{e.totalQuantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Nova Requisição de Comodato">
        <div className="space-y-4">
          <FormField label="Cliente *">
            <select value={form.clientId} onChange={(e) => setForm((f) => ({ ...f, clientId: Number(e.target.value) }))}>
              <option value={0}>Selecione...</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </FormField>
          <FormField label="Equipamento *">
            <select value={form.equipmentId} onChange={(e) => setForm((f) => ({ ...f, equipmentId: Number(e.target.value) }))}>
              <option value={0}>Selecione...</option>
              {equipment.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Quantidade">
              <input type="number" min={1} value={form.quantity} onChange={(e) => setForm((f) => ({ ...f, quantity: Number(e.target.value) }))} />
            </FormField>
            <FormField label="Tipo">
              <select value={form.requestType} onChange={(e) => setForm((f) => ({ ...f, requestType: e.target.value }))}>
                <option value="new">Novo</option>
                <option value="replacement">Substituição</option>
                <option value="expansion">Ampliação</option>
              </select>
            </FormField>
          </div>
          <FormField label="Observações">
            <textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} rows={2} style={{ resize: "none" }} />
          </FormField>
          <div className="flex gap-3 pt-2">
            <Btn variant="gold" onClick={saveRequest} disabled={saving || !form.clientId || !form.equipmentId}>
              {saving ? "Salvando..." : "Criar Requisição"}
            </Btn>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancelar</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={eqModal} onClose={() => setEqModal(false)} title="Cadastrar Equipamento">
        <div className="space-y-4">
          <FormField label="Nome *">
            <input value={eqForm.name} onChange={(e) => setEqForm((f) => ({ ...f, name: e.target.value }))} placeholder="Ex: Freezer" />
          </FormField>
          <FormField label="Categoria">
            <input value={eqForm.category} onChange={(e) => setEqForm((f) => ({ ...f, category: e.target.value }))} placeholder="Ex: Refrigeração" />
          </FormField>
          <FormField label="Quantidade Total">
            <input type="number" min={0} value={eqForm.totalQuantity} onChange={(e) => setEqForm((f) => ({ ...f, totalQuantity: Number(e.target.value) }))} />
          </FormField>
          <div className="flex gap-3 pt-2">
            <Btn variant="gold" onClick={saveEquipment} disabled={saving || !eqForm.name}>
              {saving ? "Salvando..." : "Salvar"}
            </Btn>
            <Btn variant="secondary" onClick={() => setEqModal(false)}>Cancelar</Btn>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Wrench } from "lucide-react";
import { Layout, Card, SectionHeader, Btn, Modal, FormField, EmptyState } from "../../components/ui";
import { getMaintenance, createMaintenance, updateMaintenanceStatus } from "../../server/operations";
import { getClients } from "../../server/clients";
import { getEquipment } from "../../server/equipment";

export const Route = createFileRoute("/manutencao/")({
  component: ManutencaoPage,
});

const REASONS = ["Quebra", "Defeito", "Desgaste", "Falha elétrica", "Manutenção preventiva"];
const PRIORITIES = [
  { value: "low", label: "Baixa" },
  { value: "medium", label: "Média" },
  { value: "high", label: "Alta" },
  { value: "critical", label: "Crítica" },
];

const priorityStyle: Record<string, { color: string; bg: string }> = {
  low: { color: "#10b981", bg: "rgba(16,185,129,0.12)" },
  medium: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  high: { color: "#ef4444", bg: "rgba(239,68,68,0.12)" },
  critical: { color: "#dc2626", bg: "rgba(220,38,38,0.18)" },
};
const priorityLabel: Record<string, string> = { low: "Baixa", medium: "Média", high: "Alta", critical: "Crítica" };

function ManutencaoPage() {
  const [items, setItems] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [equipment, setEquipment] = useState<any[]>([]);
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    clientId: 0, equipmentId: 0, problem: "", reason: REASONS[0],
    notes: "", responsible: "", priority: "medium", scheduledDate: "",
  });

  const load = () => getMaintenance().then(setItems);
  useEffect(() => {
    load();
    getClients().then(setClients);
    getEquipment().then(setEquipment);
  }, []);

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  async function save() {
    setSaving(true);
    try { await createMaintenance(form); await load(); setModal(false); }
    finally { setSaving(false); }
  }

  const openCount = items.filter((i) => i.m?.status === "open").length;

  return (
    <Layout title="Manutenção">
      <SectionHeader title="Ordens de Manutenção">
        <Btn variant="gold" onClick={() => { setForm({ clientId: 0, equipmentId: 0, problem: "", reason: REASONS[0], notes: "", responsible: "", priority: "medium", scheduledDate: "" }); setModal(true); }}>
          <Plus size={15} /> Nova O.S.
        </Btn>
      </SectionHeader>

      {openCount > 0 && (
        <div className="mb-4 p-3 rounded-lg flex items-center gap-3" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
          <Wrench size={16} style={{ color: "#ef4444" }} />
          <span style={{ color: "#ef4444", fontSize: 14, fontWeight: 600 }}>{openCount} O.S. abertas aguardando atendimento</span>
        </div>
      )}

      <Card>
        {items.length === 0 ? (
          <EmptyState icon={Wrench} message="Nenhuma manutenção registrada" />
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead><tr>
                <th>Código</th><th>Cliente</th><th>Equipamento</th><th>Problema</th>
                <th>Motivo</th><th>Prioridade</th><th>Status</th><th>Responsável</th>
              </tr></thead>
              <tbody>
                {items.map((row: any) => {
                  const pr = priorityStyle[row.m?.priority] ?? priorityStyle.medium;
                  return (
                    <tr key={row.m?.id}>
                      <td><span style={{ color: "#d4a017", fontFamily: "monospace", fontSize: 12 }}>{row.m?.code}</span></td>
                      <td style={{ fontWeight: 500, color: "#f8f6f0" }}>{row.client?.name}</td>
                      <td style={{ color: "#9ca3af" }}>{row.eq?.name}</td>
                      <td style={{ color: "#f8f6f0", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.m?.problem}</td>
                      <td style={{ color: "#9ca3af", fontSize: 12 }}>{row.m?.reason}</td>
                      <td>
                        <span style={{ background: pr.bg, color: pr.color, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                          {priorityLabel[row.m?.priority] ?? row.m?.priority}
                        </span>
                      </td>
                      <td>
                        <select
                          value={row.m?.status}
                          onChange={async (e) => { await updateMaintenanceStatus({ id: row.m.id, status: e.target.value }); load(); }}
                          style={{ width: "auto", padding: "3px 8px", fontSize: 12 }}
                        >
                          <option value="open">Aberto</option>
                          <option value="in-progress">Em andamento</option>
                          <option value="resolved">Resolvido</option>
                        </select>
                      </td>
                      <td style={{ color: "#9ca3af", fontSize: 12 }}>{row.m?.responsible || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title="Nova Ordem de Manutenção">
        <div className="space-y-4">
          <FormField label="Cliente *">
            <select value={form.clientId} onChange={(e) => set("clientId", Number(e.target.value))}>
              <option value={0}>Selecione...</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </FormField>
          <FormField label="Equipamento *">
            <select value={form.equipmentId} onChange={(e) => set("equipmentId", Number(e.target.value))}>
              <option value={0}>Selecione...</option>
              {equipment.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </FormField>
          <FormField label="Problema *">
            <input value={form.problem} onChange={(e) => set("problem", e.target.value)} placeholder="Descreva o problema..." />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Motivo">
              <select value={form.reason} onChange={(e) => set("reason", e.target.value)}>
                {REASONS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </FormField>
            <FormField label="Prioridade">
              <select value={form.priority} onChange={(e) => set("priority", e.target.value)}>
                {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </FormField>
            <FormField label="Responsável">
              <input value={form.responsible} onChange={(e) => set("responsible", e.target.value)} placeholder="Nome do técnico" />
            </FormField>
            <FormField label="Data Programada">
              <input type="date" value={form.scheduledDate} onChange={(e) => set("scheduledDate", e.target.value)} />
            </FormField>
          </div>
          <FormField label="Observações">
            <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} style={{ resize: "none" }} />
          </FormField>
          <div className="flex gap-3 pt-2">
            <Btn variant="gold" onClick={save} disabled={saving || !form.clientId || !form.equipmentId || !form.problem}>
              {saving ? "Salvando..." : "Registrar O.S."}
            </Btn>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancelar</Btn>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}

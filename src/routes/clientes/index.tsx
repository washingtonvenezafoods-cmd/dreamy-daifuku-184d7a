import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Search, Edit2, Trash2, Users } from "lucide-react";
import { Layout, Card, SectionHeader, Btn, Modal, FormField, EmptyState } from "../../components/ui";
import { getClients, createClient, updateClient, deleteClient } from "../../server/clients";

export const Route = createFileRoute("/clientes/")({
  component: ClientesPage,
});

const DAYS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
const CYCLE_TYPES = [
  { value: "weekly", label: "Semanal" },
  { value: "biweekly", label: "Quinzenal" },
  { value: "custom", label: "Personalizado" },
];

const emptyForm = {
  name: "", responsible: "", phone: "", whatsapp: "", address: "",
  region: "", notes: "", orderDay: "Segunda", deliveryDay: "Terça",
  cycleType: "weekly", cycleDays: 7, active: true,
};

function ClientesPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => getClients().then(setClients);
  useEffect(() => { load(); }, []);

  const filtered = clients.filter(
    (c) => c.name?.toLowerCase().includes(search.toLowerCase()) || c.region?.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() { setEditing(null); setForm(emptyForm); setModal(true); }
  function openEdit(c: any) { setEditing(c); setForm({ ...emptyForm, ...c }); setModal(true); }

  async function save() {
    setSaving(true);
    try {
      if (editing) await updateClient({ id: editing.id, ...form });
      else await createClient(form);
      await load();
      setModal(false);
    } finally { setSaving(false); }
  }

  async function remove(id: number) {
    if (!confirm("Desativar este cliente?")) return;
    await deleteClient(id);
    await load();
  }

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  return (
    <Layout title="Clientes">
      <SectionHeader title="Cadastro de Clientes">
        <Btn variant="gold" onClick={openCreate}><Plus size={15} /> Novo Cliente</Btn>
      </SectionHeader>

      <Card>
        <div className="mb-4 relative">
          <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
          <input
            placeholder="Buscar por nome ou região..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 32 }}
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={Users} message="Nenhum cliente encontrado" />
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead><tr>
                <th>Nome</th><th>Responsável</th><th>Região</th><th>WhatsApp</th>
                <th>Dia Pedido</th><th>Dia Entrega</th><th>Ciclo</th><th>Status</th><th></th>
              </tr></thead>
              <tbody>
                {filtered.map((c: any) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600, color: "#f8f6f0" }}>{c.name}</td>
                    <td style={{ color: "#9ca3af" }}>{c.responsible || "—"}</td>
                    <td style={{ color: "#9ca3af" }}>{c.region || "—"}</td>
                    <td style={{ color: "#9ca3af" }}>{c.whatsapp || c.phone || "—"}</td>
                    <td style={{ color: "#9ca3af" }}>{c.orderDay || "—"}</td>
                    <td style={{ color: "#9ca3af" }}>{c.deliveryDay || "—"}</td>
                    <td>
                      <span style={{ fontSize: 12, color: "#d4a017" }}>
                        {c.cycleType === "weekly" ? "Semanal" : c.cycleType === "biweekly" ? "Quinzenal" : `${c.cycleDays}d`}
                      </span>
                    </td>
                    <td>
                      <span style={{
                        background: c.active ? "rgba(16,185,129,0.15)" : "rgba(107,114,128,0.15)",
                        color: c.active ? "#10b981" : "#9ca3af",
                        padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600
                      }}>
                        {c.active ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(c)} style={{ background: "transparent", color: "#6b7280", padding: 4, borderRadius: 6 }}>
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => remove(c.id)} style={{ background: "transparent", color: "#6b7280", padding: 4, borderRadius: 6 }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? "Editar Cliente" : "Novo Cliente"}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <FormField label="Nome do Cliente *">
                <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Ex: Padaria São Paulo" />
              </FormField>
            </div>
            <FormField label="Responsável">
              <input value={form.responsible} onChange={(e) => set("responsible", e.target.value)} placeholder="Nome" />
            </FormField>
            <FormField label="WhatsApp">
              <input value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="(11) 99999-9999" />
            </FormField>
            <FormField label="Telefone">
              <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(11) 3333-3333" />
            </FormField>
            <FormField label="Região">
              <input value={form.region} onChange={(e) => set("region", e.target.value)} placeholder="Ex: Zona Norte" />
            </FormField>
            <div className="col-span-2">
              <FormField label="Endereço">
                <input value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Rua, número, bairro..." />
              </FormField>
            </div>
            <FormField label="Dia do Pedido">
              <select value={form.orderDay} onChange={(e) => set("orderDay", e.target.value)}>
                {DAYS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </FormField>
            <FormField label="Dia da Entrega">
              <select value={form.deliveryDay} onChange={(e) => set("deliveryDay", e.target.value)}>
                {DAYS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </FormField>
            <FormField label="Ciclo de Entrega">
              <select value={form.cycleType} onChange={(e) => set("cycleType", e.target.value)}>
                {CYCLE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </FormField>
            {form.cycleType === "custom" && (
              <FormField label="Duração do ciclo (dias)">
                <input type="number" value={form.cycleDays} onChange={(e) => set("cycleDays", Number(e.target.value))} min={1} />
              </FormField>
            )}
            <div className="col-span-2">
              <FormField label="Observações">
                <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} placeholder="Anotações sobre o cliente..." style={{ resize: "none" }} />
              </FormField>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Btn variant="gold" onClick={save} disabled={saving || !form.name}>
              {saving ? "Salvando..." : "Salvar"}
            </Btn>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancelar</Btn>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}

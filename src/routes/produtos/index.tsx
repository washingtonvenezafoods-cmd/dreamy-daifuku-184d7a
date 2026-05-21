import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Search, Edit2, Package } from "lucide-react";
import { Layout, Card, SectionHeader, Btn, Modal, FormField, EmptyState } from "../../components/ui";
import { getProducts, createProduct, updateProduct } from "../../server/products";

export const Route = createFileRoute("/produtos/")({
  component: ProdutosPage,
});

const CATEGORIES = ["Pão Francês", "Pão Especial", "Bisnaga", "Forma", "Carteira", "Mini", "Outros"];
const FERMENTATION = ["Direto", "Indireto", "Poolish", "Levain", "Massa mãe"];
const TYPES = [
  { value: "standard", label: "Padrão (por unidade)" },
  { value: "special", label: "Especial (unitário)" },
  { value: "weight", label: "Por peso" },
];

const emptyForm = {
  description: "", category: "Pão Francês", fermentationType: "Direto",
  unitWeight: 50, packageWeight: 500, unitsPerPackage: undefined as number | undefined,
  validity: 3, productType: "standard", active: true,
};

function ProdutosPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => getProducts().then(setProducts);
  useEffect(() => { load(); }, []);

  const filtered = products.filter((p) =>
    p.description?.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() { setEditing(null); setForm(emptyForm); setModal(true); }
  function openEdit(p: any) { setEditing(p); setForm({ ...emptyForm, ...p }); setModal(true); }

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const autoUnits = form.unitWeight && form.packageWeight
    ? Math.round(form.packageWeight / form.unitWeight)
    : "—";

  async function save() {
    setSaving(true);
    try {
      if (editing) await updateProduct({ id: editing.id, ...form });
      else await createProduct(form);
      await load();
      setModal(false);
    } finally { setSaving(false); }
  }

  return (
    <Layout title="Produtos">
      <SectionHeader title="Cadastro de Produtos">
        <Btn variant="gold" onClick={openCreate}><Plus size={15} /> Novo Produto</Btn>
      </SectionHeader>

      <Card>
        <div className="mb-4 relative">
          <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
          <input placeholder="Buscar produto..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 32 }} />
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={Package} message="Nenhum produto cadastrado" />
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead><tr>
                <th>Descrição</th><th>Categoria</th><th>Fermentação</th>
                <th>Peso Unit.</th><th>Peso Pacote</th><th>Un/Pacote</th>
                <th>Validade</th><th>Tipo</th><th></th>
              </tr></thead>
              <tbody>
                {filtered.map((p: any) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600, color: "#f8f6f0" }}>{p.description}</td>
                    <td style={{ color: "#d4a017", fontSize: 12 }}>{p.category}</td>
                    <td style={{ color: "#9ca3af" }}>{p.fermentationType}</td>
                    <td style={{ color: "#9ca3af" }}>{p.unitWeight ? `${p.unitWeight}g` : "—"}</td>
                    <td style={{ color: "#9ca3af" }}>{p.packageWeight ? `${p.packageWeight}g` : "—"}</td>
                    <td style={{ color: "#f8f6f0", fontWeight: 600 }}>
                      {p.productType === "special" ? "Especial" : (p.unitsPerPackage ?? "—")}
                    </td>
                    <td style={{ color: "#9ca3af" }}>{p.validity ? `${p.validity}d` : "—"}</td>
                    <td>
                      <span style={{ fontSize: 11, color: "#6b7280" }}>
                        {p.productType === "special" ? "Especial" : p.productType === "weight" ? "Peso" : "Padrão"}
                      </span>
                    </td>
                    <td>
                      <button onClick={() => openEdit(p)} style={{ background: "transparent", color: "#6b7280", padding: 4, borderRadius: 6 }}>
                        <Edit2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? "Editar Produto" : "Novo Produto"}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <FormField label="Descrição *">
                <input value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Ex: Pão Francês Média 500g" />
              </FormField>
            </div>
            <FormField label="Categoria">
              <select value={form.category} onChange={(e) => set("category", e.target.value)}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField label="Tipo de Fermentação">
              <select value={form.fermentationType} onChange={(e) => set("fermentationType", e.target.value)}>
                {FERMENTATION.map((f) => <option key={f}>{f}</option>)}
              </select>
            </FormField>
            <FormField label="Tipo do Produto">
              <select value={form.productType} onChange={(e) => set("productType", e.target.value)}>
                {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </FormField>
            <FormField label="Validade (dias)">
              <input type="number" value={form.validity} onChange={(e) => set("validity", Number(e.target.value))} min={1} />
            </FormField>
            {form.productType !== "special" && (
              <>
                <FormField label="Peso por Unidade (g)">
                  <input type="number" value={form.unitWeight} onChange={(e) => set("unitWeight", Number(e.target.value))} min={1} />
                </FormField>
                <FormField label="Peso do Pacote (g)">
                  <input type="number" value={form.packageWeight} onChange={(e) => set("packageWeight", Number(e.target.value))} min={1} />
                </FormField>
                <div className="col-span-2 p-3 rounded-lg" style={{ background: "rgba(212,160,23,0.08)", border: "1px solid rgba(212,160,23,0.2)" }}>
                  <div className="text-xs" style={{ color: "#9ca3af" }}>Cálculo automático:</div>
                  <div className="font-bold mt-1" style={{ color: "#d4a017" }}>
                    {autoUnits} unidades por pacote
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Btn variant="gold" onClick={save} disabled={saving || !form.description}>
              {saving ? "Salvando..." : "Salvar"}
            </Btn>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancelar</Btn>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}

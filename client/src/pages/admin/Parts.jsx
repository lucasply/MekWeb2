import { useState, useEffect, useCallback } from "react";
import api from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";

const EMPTY = {
  name: "", description: "", sku: "", carMake: "", carModel: "",
  yearFrom: "", yearTo: "", price: "", stock: "0", imageUrl: "",
};

export default function AdminParts() {
  const [parts, setParts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState(null); // null | "create" | "edit"
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteId, setDeleteId] = useState(null);

  const fetchParts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      const { data } = await api.get("/parts", { params });
      setParts(data.parts);
      setTotal(data.total);
      setPages(data.pages);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => {
    const t = setTimeout(fetchParts, 300);
    return () => clearTimeout(t);
  }, [fetchParts]);

  const openCreate = () => { setForm(EMPTY); setFormErrors({}); setEditing(null); setModal("create"); };
  const openEdit = (p) => {
    setForm({
      name: p.name, description: p.description || "", sku: p.sku,
      carMake: p.carMake, carModel: p.carModel,
      yearFrom: p.yearFrom, yearTo: p.yearTo ?? "",
      price: p.price, stock: p.stock, imageUrl: p.imageUrl || "",
    });
    setFormErrors({});
    setEditing(p);
    setModal("edit");
  };
  const closeModal = () => { setModal(null); setEditing(null); };

  const setField = (f) => (e) => {
    setForm(prev => ({ ...prev, [f]: e.target.value }));
    setFormErrors(prev => ({ ...prev, [f]: undefined }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormErrors({});
    try {
      const payload = {
        ...form,
        yearFrom: Number(form.yearFrom),
        yearTo: form.yearTo ? Number(form.yearTo) : null,
        price: Number(form.price),
        stock: Number(form.stock),
        imageUrl: form.imageUrl || null,
        description: form.description || null,
      };
      if (modal === "create") {
        await api.post("/parts", payload);
      } else {
        await api.patch(`/parts/${editing.id}`, payload);
      }
      closeModal();
      fetchParts();
    } catch (err) {
      if (err.response?.data?.errors) {
        const map = {};
        err.response.data.errors.forEach(e => { map[e.field] = e.message; });
        setFormErrors(map);
      } else {
        setFormErrors({ _global: err.response?.data?.error || "Save failed" });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/parts/${deleteId}`);
      setDeleteId(null);
      fetchParts();
    } catch (e) { console.error(e); }
  };

  return (
    <AdminLayout
      title="Parts"
      actions={
        <button onClick={openCreate} className="bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors">
          + Add Part
        </button>
      }
    >
      {/* Search */}
      <div className="mb-6 flex gap-3">
        <input
          type="text" placeholder="Search parts..." value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          className="bg-dark-700 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-brand-500 flex-1 max-w-sm"
        />
        <span className="text-sm text-white/30 self-center">{total} parts</span>
      </div>

      {/* Table */}
      <div className="bg-dark-800 border border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-white/40 text-xs uppercase tracking-wider">
                <th className="text-left px-6 py-3">Name</th>
                <th className="text-left px-6 py-3">SKU</th>
                <th className="text-left px-6 py-3">Vehicle</th>
                <th className="text-left px-6 py-3">Price</th>
                <th className="text-left px-6 py-3">Stock</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-6 py-4"><div className="h-4 bg-dark-600 rounded animate-pulse" /></td></tr>
                ))
              ) : parts.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-12 text-center text-white/30">No parts found</td></tr>
              ) : parts.map(p => (
                <tr key={p.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 font-medium max-w-[200px] truncate">{p.name}</td>
                  <td className="px-6 py-4 text-white/50 font-mono text-xs">{p.sku}</td>
                  <td className="px-6 py-4 text-white/60">{p.carMake} {p.carModel} <span className="text-white/30">({p.yearFrom}–{p.yearTo ?? "now"})</span></td>
                  <td className="px-6 py-4 text-white">${Number(p.price).toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={p.stock > 0 ? "text-green-400" : "text-red-400"}>{p.stock}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openEdit(p)} className="text-xs text-white/40 hover:text-white transition-colors px-2 py-1">Edit</button>
                      <button onClick={() => setDeleteId(p.id)} className="text-xs text-red-500/50 hover:text-red-400 transition-colors px-2 py-1">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center gap-2 mt-4">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="px-3 py-1.5 rounded-lg bg-dark-700 border border-white/10 text-xs disabled:opacity-30">← Prev</button>
          <span className="text-xs text-white/40">Page {page} of {pages}</span>
          <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
            className="px-3 py-1.5 rounded-lg bg-dark-700 border border-white/10 text-xs disabled:opacity-30">Next →</button>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-dark-800 border border-white/10 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <h2 className="font-semibold">{modal === "create" ? "Add New Part" : "Edit Part"}</h2>
              <button onClick={closeModal} className="text-white/40 hover:text-white text-xl leading-none">×</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formErrors._global && <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">{formErrors._global}</div>}

              <div className="grid grid-cols-2 gap-4">
                <MF label="Part Name" error={formErrors.name} colSpan>
                  <input value={form.name} onChange={setField("name")} className={mc(formErrors.name)} />
                </MF>
                <MF label="SKU" error={formErrors.sku}>
                  <input value={form.sku} onChange={setField("sku")} className={mc(formErrors.sku)} />
                </MF>
                <MF label="Car Make" error={formErrors.carMake}>
                  <input value={form.carMake} onChange={setField("carMake")} className={mc(formErrors.carMake)} />
                </MF>
                <MF label="Car Model" error={formErrors.carModel}>
                  <input value={form.carModel} onChange={setField("carModel")} className={mc(formErrors.carModel)} />
                </MF>
                <MF label="Year From" error={formErrors.yearFrom}>
                  <input type="number" value={form.yearFrom} onChange={setField("yearFrom")} className={mc(formErrors.yearFrom)} />
                </MF>
                <MF label="Year To (blank = present)" error={formErrors.yearTo}>
                  <input type="number" value={form.yearTo} onChange={setField("yearTo")} className={mc(formErrors.yearTo)} />
                </MF>
                <MF label="Price ($)" error={formErrors.price}>
                  <input type="number" step="0.01" value={form.price} onChange={setField("price")} className={mc(formErrors.price)} />
                </MF>
                <MF label="Stock" error={formErrors.stock}>
                  <input type="number" value={form.stock} onChange={setField("stock")} className={mc(formErrors.stock)} />
                </MF>
                <MF label="Image URL (optional)" error={formErrors.imageUrl} colSpan>
                  <input value={form.imageUrl} onChange={setField("imageUrl")} className={mc(formErrors.imageUrl)} />
                </MF>
                <MF label="Description (optional)" error={formErrors.description} colSpan>
                  <textarea rows={3} value={form.description} onChange={setField("description")} className={mc(formErrors.description) + " resize-none"} />
                </MF>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="flex-1 bg-dark-700 hover:bg-dark-600 text-white/70 py-3 rounded-xl text-sm transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="flex-1 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl text-sm transition-colors">
                  {saving ? "Saving..." : modal === "create" ? "Add Part" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-dark-800 border border-white/10 rounded-2xl p-6 max-w-sm w-full text-center">
            <p className="text-4xl mb-4">🗑️</p>
            <h3 className="font-semibold mb-2">Remove this part?</h3>
            <p className="text-sm text-white/50 mb-6">It will be hidden from the catalog but not permanently deleted.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 bg-dark-700 hover:bg-dark-600 py-3 rounded-xl text-sm transition-colors">Cancel</button>
              <button onClick={handleDelete} className="flex-1 bg-red-600 hover:bg-red-500 py-3 rounded-xl text-sm font-semibold transition-colors">Remove</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

function MF({ label, error, children, colSpan }) {
  return (
    <div className={colSpan ? "col-span-2" : ""}>
      <label className="block text-xs text-white/50 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}

function mc(error) {
  return `w-full bg-dark-700 border ${error ? "border-red-500/50" : "border-white/10"} rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-brand-500 transition-colors`;
}

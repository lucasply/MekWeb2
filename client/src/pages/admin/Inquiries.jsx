import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";

const STATUS_COLORS = {
  PENDING:     "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  IN_PROGRESS: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  RESOLVED:    "bg-green-500/15 text-green-400 border-green-500/20",
  CLOSED:      "bg-white/5 text-white/40 border-white/10",
};

const TYPE_COLORS = {
  GENERAL:      "bg-white/5 text-white/50",
  PART_REQUEST: "bg-brand-500/15 text-brand-400",
  REPAIR:       "bg-purple-500/15 text-purple-400",
};

export default function AdminInquiries() {
  const [searchParams] = useSearchParams();
  const [inquiries, setInquiries] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "");
  const [typeFilter, setTypeFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.type = typeFilter;
      const { data } = await api.get("/inquiries", { params });
      setInquiries(data.inquiries);
      setTotal(data.total);
      setPages(data.pages);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, statusFilter, typeFilter]);

  useEffect(() => { fetchInquiries(); }, [fetchInquiries]);

  const openInquiry = (inq) => {
    setSelected(inq);
    setNotes(inq.adminNotes || "");
    setNewStatus(inq.status);
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const { data } = await api.patch(`/inquiries/${selected.id}`, {
        status: newStatus,
        adminNotes: notes || undefined,
      });
      setSelected(data);
      fetchInquiries();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  return (
    <AdminLayout title="Inquiries">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="bg-dark-700 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500">
          <option value="">All Statuses</option>
          {["PENDING","IN_PROGRESS","RESOLVED","CLOSED"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
          className="bg-dark-700 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500">
          <option value="">All Types</option>
          {["GENERAL","PART_REQUEST","REPAIR"].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <span className="text-sm text-white/30 self-center ml-auto">{total} inquiries</span>
      </div>

      <div className="flex gap-6">
        {/* List */}
        <div className="flex-1 min-w-0">
          <div className="bg-dark-800 border border-white/5 rounded-2xl overflow-hidden">
            {loading ? (
              <div className="divide-y divide-white/5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="px-6 py-4"><div className="h-4 bg-dark-600 rounded animate-pulse mb-2" /><div className="h-3 bg-dark-600 rounded animate-pulse w-1/2" /></div>
                ))}
              </div>
            ) : inquiries.length === 0 ? (
              <p className="text-white/30 text-sm p-8 text-center">No inquiries found</p>
            ) : (
              <div className="divide-y divide-white/5">
                {inquiries.map(inq => (
                  <button
                    key={inq.id}
                    onClick={() => openInquiry(inq)}
                    className={`w-full text-left px-6 py-4 hover:bg-white/5 transition-colors ${selected?.id === inq.id ? "bg-white/5 border-l-2 border-brand-500" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{inq.subject}</p>
                        <p className="text-xs text-white/40 mt-0.5 truncate">{inq.customerName} · {inq.customerEmail}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[inq.status]}`}>{inq.status}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${TYPE_COLORS[inq.type]}`}>{inq.type}</span>
                      </div>
                    </div>
                    <p className="text-xs text-white/20 mt-2">{new Date(inq.createdAt).toLocaleString()}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {pages > 1 && (
            <div className="flex items-center gap-2 mt-4">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 rounded-lg bg-dark-700 border border-white/10 text-xs disabled:opacity-30">← Prev</button>
              <span className="text-xs text-white/40">Page {page} of {pages}</span>
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                className="px-3 py-1.5 rounded-lg bg-dark-700 border border-white/10 text-xs disabled:opacity-30">Next →</button>
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="w-96 shrink-0 bg-dark-800 border border-white/5 rounded-2xl p-6 self-start sticky top-6">
            <div className="flex items-start justify-between mb-4">
              <h3 className="font-semibold text-sm leading-tight pr-4">{selected.subject}</h3>
              <button onClick={() => setSelected(null)} className="text-white/30 hover:text-white text-xl leading-none shrink-0">×</button>
            </div>

            <div className="space-y-2 mb-4 text-xs text-white/50">
              <p><span className="text-white/30">From:</span> {selected.customerName}</p>
              <p><span className="text-white/30">Email:</span> {selected.customerEmail}</p>
              <p><span className="text-white/30">Type:</span> <span className={`px-1.5 py-0.5 rounded ${TYPE_COLORS[selected.type]}`}>{selected.type}</span></p>
              <p><span className="text-white/30">Received:</span> {new Date(selected.createdAt).toLocaleString()}</p>
            </div>

            <div className="bg-dark-700 rounded-xl p-4 mb-5 text-sm text-white/70 leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap">
              {selected.message}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-white/40 mb-1.5">Status</label>
                <select value={newStatus} onChange={e => setNewStatus(e.target.value)}
                  className="w-full bg-dark-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500">
                  {["PENDING","IN_PROGRESS","RESOLVED","CLOSED"].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-white/40 mb-1.5">Admin Notes (internal)</label>
                <textarea
                  rows={4} value={notes} onChange={e => setNotes(e.target.value)}
                  placeholder="Add internal notes..."
                  className="w-full bg-dark-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-brand-500 resize-none"
                />
              </div>
              <button onClick={handleUpdate} disabled={saving}
                className="w-full bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors">
                {saving ? "Saving..." : "Update Inquiry"}
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

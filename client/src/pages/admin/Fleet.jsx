import { useState, useEffect, useCallback } from "react";
import api from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";

const STATUS_COLORS = {
  PENDING:     "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  IN_PROGRESS: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  QUOTED:      "bg-purple-500/15 text-purple-400 border-purple-500/20",
  RESOLVED:    "bg-green-500/15 text-green-400 border-green-500/20",
  CLOSED:      "bg-white/5 text-white/40 border-white/10",
};

const TYPE_COLORS = {
  REPAIR:     "bg-orange-500/15 text-orange-400",
  BULK_PARTS: "bg-brand-500/15 text-brand-400",
  BOTH:       "bg-purple-500/15 text-purple-400",
};

const TYPE_LABELS = { REPAIR: "Repair", BULK_PARTS: "Bulk Parts", BOTH: "Repairs + Parts" };

export default function AdminFleet() {
  const [inquiries, setInquiries]   = useState([]);
  const [total, setTotal]           = useState(0);
  const [pages, setPages]           = useState(1);
  const [page, setPage]             = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter]     = useState("");
  const [loading, setLoading]       = useState(true);

  const [selected, setSelected]     = useState(null);
  const [notes, setNotes]           = useState("");
  const [newStatus, setNewStatus]   = useState("");
  const [quotedAmount, setQuotedAmount] = useState("");
  const [saving, setSaving]         = useState(false);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (statusFilter) params.status      = statusFilter;
      if (typeFilter)   params.requestType = typeFilter;
      const { data } = await api.get("/fleet", { params });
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
    setQuotedAmount(inq.quotedAmount != null ? String(inq.quotedAmount) : "");
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const payload = {
        status:       newStatus || undefined,
        adminNotes:   notes     || undefined,
        quotedAmount: quotedAmount ? Number(quotedAmount) : null,
      };
      const { data } = await api.patch(`/fleet/${selected.id}`, payload);
      setSelected(data);
      fetchInquiries();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  return (
    <AdminLayout title="Fleet Inquiries">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="bg-dark-700 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500">
          <option value="">All Statuses</option>
          {["PENDING","IN_PROGRESS","QUOTED","RESOLVED","CLOSED"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
          className="bg-dark-700 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500">
          <option value="">All Types</option>
          {["REPAIR","BULK_PARTS","BOTH"].map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
        </select>
        <span className="text-sm text-white/30 self-center ml-auto">{total} fleet inquiries</span>
      </div>

      <div className="flex gap-6">
        {/* List */}
        <div className="flex-1 min-w-0">
          <div className="bg-dark-800 border border-white/5 rounded-2xl overflow-hidden">
            {loading ? (
              <div className="divide-y divide-white/5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="px-6 py-5 space-y-2">
                    <div className="h-4 bg-dark-600 rounded animate-pulse w-1/2" />
                    <div className="h-3 bg-dark-600 rounded animate-pulse w-1/3" />
                  </div>
                ))}
              </div>
            ) : inquiries.length === 0 ? (
              <div className="text-center py-16 text-white/30">
                <p className="text-4xl mb-3">🚛</p>
                <p className="font-display text-2xl tracking-wider">NO FLEET INQUIRIES</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {inquiries.map(inq => (
                  <button
                    key={inq.id} onClick={() => openInquiry(inq)}
                    className={`w-full text-left px-6 py-4 hover:bg-white/5 transition-colors ${selected?.id === inq.id ? "bg-white/5 border-l-2 border-brand-500" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-sm truncate">{inq.companyName}</p>
                          <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${TYPE_COLORS[inq.requestType]}`}>
                            {TYPE_LABELS[inq.requestType]}
                          </span>
                        </div>
                        <p className="text-xs text-white/40 truncate">{inq.contactName} · {inq.contactEmail}</p>
                        <p className="text-xs text-white/30 mt-1">
                          {inq.vehicles.length} vehicle{inq.vehicles.length !== 1 ? "s" : ""} · Fleet of {inq.fleetSize}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[inq.status]}`}>{inq.status}</span>
                        {inq.quotedAmount != null && (
                          <span className="text-xs text-green-400 font-semibold">${Number(inq.quotedAmount).toLocaleString()}</span>
                        )}
                        <span className="text-xs text-white/20">{new Date(inq.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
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
          <div className="w-96 shrink-0 bg-dark-800 border border-white/5 rounded-2xl p-6 self-start sticky top-6 max-h-[calc(100vh-120px)] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold">{selected.companyName}</h3>
                <span className={`text-xs px-2 py-0.5 rounded ${TYPE_COLORS[selected.requestType]}`}>
                  {TYPE_LABELS[selected.requestType]}
                </span>
              </div>
              <button onClick={() => setSelected(null)} className="text-white/30 hover:text-white text-xl leading-none ml-2 shrink-0">×</button>
            </div>

            {/* Contact */}
            <div className="bg-dark-700 rounded-xl p-4 mb-4 space-y-1.5 text-xs text-white/60">
              <p><span className="text-white/30">Contact:</span> {selected.contactName}</p>
              <p><span className="text-white/30">Email:</span> {selected.contactEmail}</p>
              {selected.contactPhone && <p><span className="text-white/30">Phone:</span> {selected.contactPhone}</p>}
              <p><span className="text-white/30">Fleet size:</span> {selected.fleetSize} vehicles total</p>
            </div>

            {/* Vehicles */}
            <div className="mb-4">
              <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-2">
                Submitted Vehicles ({selected.vehicles.length})
              </p>
              <div className="space-y-2">
                {selected.vehicles.map((v, i) => (
                  <div key={v.id} className="bg-dark-700 border border-white/5 rounded-lg px-3 py-2.5 text-xs">
                    <p className="font-semibold text-white">{v.year} {v.make} {v.model}</p>
                    {v.licensePlate && <p className="text-white/40 mt-0.5">Plate: {v.licensePlate}</p>}
                    {v.notes && <p className="text-white/50 mt-1 italic">"{v.notes}"</p>}
                  </div>
                ))}
              </div>
            </div>

            {/* Message */}
            <div className="mb-4">
              <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-2">Message</p>
              <div className="bg-dark-700 rounded-xl p-3 text-xs text-white/70 leading-relaxed max-h-28 overflow-y-auto whitespace-pre-wrap">
                {selected.message}
              </div>
            </div>

            {/* Parts requested */}
            {selected.partsRequested && (
              <div className="mb-4">
                <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-2">Parts Requested</p>
                <div className="bg-dark-700 rounded-xl p-3 text-xs text-white/70 leading-relaxed max-h-24 overflow-y-auto whitespace-pre-wrap font-mono">
                  {selected.partsRequested}
                </div>
              </div>
            )}

            {/* Admin controls */}
            <div className="space-y-3 pt-3 border-t border-white/5">
              <div>
                <label className="block text-xs text-white/40 mb-1.5">Status</label>
                <select value={newStatus} onChange={e => setNewStatus(e.target.value)}
                  className="w-full bg-dark-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500">
                  {["PENDING","IN_PROGRESS","QUOTED","RESOLVED","CLOSED"].map(s =>
                    <option key={s} value={s}>{s}</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs text-white/40 mb-1.5">Quoted Amount ($)</label>
                <input
                  type="number" step="0.01" min="0" value={quotedAmount}
                  onChange={e => setQuotedAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-dark-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/25 focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs text-white/40 mb-1.5">Admin Notes (internal)</label>
                <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)}
                  placeholder="Internal notes..."
                  className="w-full bg-dark-700 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/25 focus:outline-none focus:border-brand-500 resize-none"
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

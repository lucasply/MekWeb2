import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/parts", { params: { limit: 1 } }),
      api.get("/inquiries", { params: { limit: 5 } }),
      api.get("/inquiries", { params: { limit: 1, status: "PENDING" } }),
      api.get("/fleet",     { params: { limit: 1 } }),
      api.get("/fleet",     { params: { limit: 1, status: "PENDING" } }),
    ]).then(([partsRes, inquiriesRes, pendingRes, fleetRes, fleetPendingRes]) => {
      setStats({
        totalParts:      partsRes.data.total,
        totalInquiries:  inquiriesRes.data.total,
        pendingInquiries:pendingRes.data.total,
        totalFleet:      fleetRes.data.total,
        pendingFleet:    fleetPendingRes.data.total,
      });
      setRecentInquiries(inquiriesRes.data.inquiries);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statusColor = {
    PENDING: "bg-yellow-500/15 text-yellow-400",
    IN_PROGRESS: "bg-blue-500/15 text-blue-400",
    RESOLVED: "bg-green-500/15 text-green-400",
    CLOSED: "bg-white/10 text-white/40",
  };

  return (
    <AdminLayout title="Dashboard">
      {loading ? (
        <div className="grid sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {[1,2,3,4,5].map(i => <div key={i} className="h-28 bg-dark-700 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Total Parts",       value: stats?.totalParts      ?? 0, link: "/admin/parts",                color: "text-brand-500" },
            { label: "Total Inquiries",   value: stats?.totalInquiries  ?? 0, link: "/admin/inquiries",            color: "text-white" },
            { label: "Pending Inquiries", value: stats?.pendingInquiries?? 0, link: "/admin/inquiries?status=PENDING", color: "text-yellow-400" },
            { label: "Fleet Inquiries",   value: stats?.totalFleet      ?? 0, link: "/admin/fleet",                color: "text-purple-400" },
            { label: "Fleet Pending",     value: stats?.pendingFleet    ?? 0, link: "/admin/fleet?status=PENDING", color: "text-red-400" },
          ].map(s => (
            <Link key={s.label} to={s.link} className="bg-dark-700 border border-white/5 rounded-2xl p-6 hover:border-brand-500/30 transition-colors">
              <p className="text-sm text-white/40 mb-2">{s.label}</p>
              <p className={`text-4xl font-bold ${s.color}`}>{s.value}</p>
            </Link>
          ))}
        </div>
      )}

      <div className="bg-dark-800 border border-white/5 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <h2 className="font-semibold">Recent Inquiries</h2>
          <Link to="/admin/inquiries" className="text-sm text-brand-500 hover:text-brand-400">View all →</Link>
        </div>
        {recentInquiries.length === 0 ? (
          <p className="text-white/30 text-sm p-6">No inquiries yet.</p>
        ) : (
          <div className="divide-y divide-white/5">
            {recentInquiries.map(inq => (
              <Link key={inq.id} to={`/admin/inquiries`} className="flex items-center justify-between px-6 py-4 hover:bg-white/5 transition-colors">
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{inq.subject}</p>
                  <p className="text-xs text-white/40 mt-0.5">{inq.customerName} · {inq.customerEmail}</p>
                </div>
                <div className="flex items-center gap-3 ml-4 shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor[inq.status]}`}>{inq.status}</span>
                  <span className="text-xs text-white/30">{new Date(inq.createdAt).toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const nav = [
  { to: "/admin",            label: "Dashboard",       icon: "📊", end: true },
  { to: "/admin/parts",      label: "Parts",           icon: "🔧" },
  { to: "/admin/inquiries",  label: "Inquiries",       icon: "📬" },
  { to: "/admin/fleet",      label: "Fleet",           icon: "🚛" },
];

export default function AdminLayout({ title, children, actions }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside className="w-56 bg-dark-800 border-r border-white/5 flex flex-col py-6 px-3 shrink-0">
        <p className="text-xs text-white/20 font-medium tracking-widest uppercase px-3 mb-3">Admin</p>
        <nav className="flex flex-col gap-1 flex-1">
          {nav.map(({ to, label, icon, end }) => (
            <NavLink
              key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? "bg-brand-600/20 text-brand-400" : "text-white/50 hover:text-white hover:bg-white/5"
                }`
              }
            >
              <span>{icon}</span>{label}
            </NavLink>
          ))}
        </nav>
        <div className="px-3 pt-4 border-t border-white/5">
          <p className="text-xs text-white/30 mb-2 truncate">{user?.email}</p>
          <button
            onClick={() => { logout(); navigate("/"); }}
            className="text-xs text-white/40 hover:text-white transition-colors"
          >
            Sign out →
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="font-display text-4xl tracking-wider">{title?.toUpperCase()}</h1>
            {actions && <div className="flex gap-3">{actions}</div>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

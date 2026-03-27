import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate("/"); };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${isActive ? "text-brand-500" : "text-white/70 hover:text-white"}`;

  return (
    <nav className="sticky top-0 z-50 bg-dark-800/90 backdrop-blur border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="font-display text-2xl tracking-widest text-brand-500">
          MEK<span className="text-white">WEB</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/parts" className={linkClass}>Parts</NavLink>
          <NavLink to="/contact" className={linkClass}>Contact</NavLink>
          <NavLink to="/fleet" className={linkClass}>Fleet</NavLink>

          {isAdmin && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <span className="text-xs text-white/40">{user.firstName}</span>
              <button onClick={handleLogout} className="text-sm text-white/60 hover:text-white transition-colors">
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login" className="bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
              Admin Login
            </Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <button onClick={() => setOpen(!open)} className="md:hidden text-white/70 p-1">
          <div className="w-5 h-4 flex flex-col justify-between">
            <span className={`block h-0.5 bg-current transition-all ${open ? "rotate-45 translate-y-1.5" : ""}`} />
            <span className={`block h-0.5 bg-current transition-all ${open ? "opacity-0" : ""}`} />
            <span className={`block h-0.5 bg-current transition-all ${open ? "-rotate-45 -translate-y-2" : ""}`} />
          </div>
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-dark-800 border-t border-white/5 px-4 pb-4 space-y-3">
          <NavLink to="/" end className={linkClass} onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/parts" className={linkClass} onClick={() => setOpen(false)}>Parts</NavLink>
          <NavLink to="/fleet" className={linkClass} onClick={() => setOpen(false)}>Fleet</NavLink>
          <NavLink to="/contact" className={linkClass} onClick={() => setOpen(false)}>Contact</NavLink>
          {isAdmin && <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>Admin</NavLink>}
          {user ? (
            <button onClick={() => { handleLogout(); setOpen(false); }} className="block text-sm text-white/60">Sign out</button>
          ) : (
            <Link to="/login" className="block text-sm text-brand-500" onClick={() => setOpen(false)}>Admin Login</Link>
          )}
        </div>
      )}
    </nav>
  );
}

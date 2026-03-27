import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Parts from "./pages/Parts";
import PartDetail from "./pages/PartDetail";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminParts from "./pages/admin/Parts";
import AdminInquiries from "./pages/admin/Inquiries";
import AdminFleet from "./pages/admin/Fleet";
import Fleet from "./pages/Fleet";
import FleetRequest from "./pages/FleetRequest";

function AdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/parts" element={<Parts />} />
        <Route path="/parts/:id" element={<PartDetail />} />
        <Route path="/fleet" element={<Fleet />} />
        <Route path="/fleet/request" element={<FleetRequest />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/parts" element={<AdminRoute><AdminParts /></AdminRoute>} />
        <Route path="/admin/inquiries" element={<AdminRoute><AdminInquiries /></AdminRoute>} />
        <Route path="/admin/fleet" element={<AdminRoute><AdminFleet /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

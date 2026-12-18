import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import { ShowtimeLogo } from "../../components/ShowtimeLogo";
import {
  LayoutDashboard,
  Activity,
  AlertTriangle,
  Building2,
  User,
  HelpCircle,
  FileBarChart,
  LogOut,
} from "lucide-react";
import "../../styles/admin.css";

export function AdminLayout() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/", { replace: true });
  };

  return (
    <div className="admin-shell">
      <div className="noise" />

      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <ShowtimeLogo variant="landing" className="admin-showtime-logo" />
          <span className="admin-brand-tag">
            {import.meta.env.DEV ? "Admin Preview" : "Admin Console"}
          </span>
        </div>

        <nav className="admin-nav">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              `admin-nav-item ${isActive ? "active" : ""}`
            }
          >
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </NavLink>
          <NavLink
            to="/admin/analytics"
            className={({ isActive }) =>
              `admin-nav-item ${isActive ? "active" : ""}`
            }
          >
            <Activity size={18} />
            <span>Pulse Analytics</span>
          </NavLink>
          <NavLink
            to="/admin/signals"
            className={({ isActive }) =>
              `admin-nav-item ${isActive ? "active" : ""}`
            }
          >
            <AlertTriangle size={18} />
            <span>Signals</span>
          </NavLink>

          <div className="admin-nav-divider" />

          <NavLink
            to="/admin/departments"
            className={({ isActive }) =>
              `admin-nav-item ${isActive ? "active" : ""}`
            }
          >
            <Building2 size={18} />
            <span>Departments</span>
          </NavLink>
          <NavLink
            to="/admin/employees"
            className={({ isActive }) =>
              `admin-nav-item ${isActive ? "active" : ""}`
            }
          >
            <User size={18} />
            <span>Employees</span>
          </NavLink>

          <div className="admin-nav-divider" />

          <NavLink
            to="/admin/questions"
            className={({ isActive }) =>
              `admin-nav-item ${isActive ? "active" : ""}`
            }
          >
            <HelpCircle size={18} />
            <span>Questions</span>
          </NavLink>
          <NavLink
            to="/admin/reports"
            className={({ isActive }) =>
              `admin-nav-item ${isActive ? "active" : ""}`
            }
          >
            <FileBarChart size={18} />
            <span>Reports</span>
          </NavLink>

          <div className="admin-nav-divider" />

          <div style={{ flex: 1 }} />

          <button
            onClick={handleSignOut}
            className="admin-nav-item admin-signout-item"
            type="button"
          >
            <LogOut size={18} />
            <span>Sign Out ({profile?.firstName})</span>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}

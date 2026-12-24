import { useCallback, useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Award,
  BookOpen,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings as SettingsIcon,
  X,
} from "lucide-react";

import { useAuth } from "./context/AuthContext";
import { RequireAuth, RedirectIfAuthed } from "./components/RouteGuards";
import { initials, roleLabel } from "./lib/format";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Courses from "./pages/Courses";
import Assignments from "./pages/Assignments";
import Certificates from "./pages/Certificates";
import StudySchedule from "./pages/StudySchedule";
import Settings from "./pages/Settings";

import "./App.css";

const NAV_GROUPS = [
  {
    label: "Study",
    items: [
      { name: "Dashboard", path: "/", icon: LayoutDashboard },
      { name: "My Courses", path: "/courses", icon: BookOpen },
      { name: "Assignments", path: "/assignments", icon: ClipboardList },
      { name: "Certificates", path: "/certificates", icon: Award },
      { name: "Study Schedule", path: "/schedule", icon: CalendarDays },
    ],
  },
  {
    label: "Account",
    items: [{ name: "Settings", path: "/settings", icon: SettingsIcon }],
  },
];

const ROUTE_LABELS = {
  "/": "Dashboard",
  "/courses": "My Courses",
  "/assignments": "Assignments",
  "/certificates": "Certificates",
  "/schedule": "Study Schedule",
  "/settings": "Settings",
};

function Sidebar({ open, onClose }) {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const name = profile?.full_name || "Student";

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {open && (
        <div className="sidebar-overlay" onClick={onClose} aria-hidden="true" />
      )}
      <aside className={`sidebar${open ? " sidebar-open" : ""}`}>
        <div className="sidebar-head">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <GraduationCap size={22} />
            </span>
            <span className="brand-text">
              <span className="brand-name">EduLearn</span>
              <span className="brand-sub">Learning studio</span>
            </span>
          </div>
          <button
            type="button"
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main">
          {NAV_GROUPS.map((group) => (
            <div className="menu-group" key={group.label}>
              <p className="menu-title">{group.label}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    onClick={onClose}
                    className={({ isActive }) =>
                      isActive ? "menu active" : "menu"
                    }
                  >
                    <Icon size={19} aria-hidden="true" />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="sidebar-user">
            <span className="avatar avatar-mint">{initials(name)}</span>
            <div className="sidebar-user-info">
              <b>{name}</b>
              <small>{roleLabel(profile?.role)}</small>
            </div>
          </div>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" />
            <span>Log out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

function Topbar({ onMenu }) {
  const { pathname } = useLocation();
  const { profile } = useAuth();
  const name = profile?.full_name || "Student";
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={onMenu}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <nav className="crumbs" aria-label="Breadcrumb">
          <span>EduLearn</span>
          <span className="crumb-sep" aria-hidden="true">
            /
          </span>
          <strong>{ROUTE_LABELS[pathname] || "Dashboard"}</strong>
        </nav>
      </div>

      <div className="topbar-right">
        <span className="date-chip">{today}</span>
        <div className="profile-chip">
          <span className="avatar avatar-sm">{initials(name)}</span>
          <span className="profile-name">{name}</span>
        </div>
      </div>
    </header>
  );
}

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const openSidebar = useCallback(() => setSidebarOpen(true), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  return (
    <div className="app">
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />
      <div className="main">
        <Topbar onMenu={openSidebar} />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/assignments" element={<Assignments />} />
          <Route path="/certificates" element={<Certificates />} />
          <Route path="/schedule" element={<StudySchedule />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <RedirectIfAuthed>
              <Login />
            </RedirectIfAuthed>
          }
        />
        <Route
          path="/register"
          element={
            <RedirectIfAuthed>
              <Register />
            </RedirectIfAuthed>
          }
        />
        <Route
          path="/*"
          element={
            <RequireAuth>
              <MainLayout />
            </RequireAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;


import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  useLocation,
  Navigate
} from "react-router-dom";

import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Award,
  Settings as SettingsIcon,
  Bell,
  Search,
  Users,
  LogOut
} from "lucide-react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Courses from "./pages/Courses";
import Assignments from "./pages/Assignments";
import Certificates from "./pages/Certificates";
import StudySchedule from "./pages/StudySchedule";
import Settings from "./pages/Settings";

import "./App.css";

function Sidebar() {
  const menu = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "My Courses", path: "/courses", icon: BookOpen },
    { name: "Assignments", path: "/assignments", icon: ClipboardList },
    { name: "Certificates", path: "/certificates", icon: Award },
    { name: "Study Schedule", path: "/schedule", icon: Users },
    { name: "Settings", path: "/settings", icon: SettingsIcon }
  ];

  return (
    <aside className="sidebar">
      <h2 className="logo">
        <GraduationCap /> EduLearn
      </h2>

      <p className="menu-title">MAIN MENU</p>

      {menu.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              isActive ? "menu active" : "menu"
            }
          >
            <Icon size={20} />
            <span>{item.name}</span>
          </NavLink>
        );
      })}

      <NavLink to="/login" className="menu">
        <LogOut size={20} />
        <span>Logout</span>
      </NavLink>
    </aside>
  );
}

function Navbar() {
  const location = useLocation();

  const titles = {
    "/": "Dashboard",
    "/courses": "My Courses",
    "/assignments": "Assignments",
    "/certificates": "Certificates",
    "/schedule": "Study Schedule",
    "/settings": "Settings"
  };

  return (
    <header className="navbar">
      <div>
        <h3>{titles[location.pathname] || "EduLearn"}</h3>
        <p>Welcome back to your learning platform!</p>
      </div>

      <div className="nav-actions">
        <Search />
        <Bell />
        <div className="avatar">NM</div>
        <b>Neha Malviya</b>
      </div>
    </header>
  );
}

function MainLayout() {
  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <Navbar />

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/assignments" element={<Assignments />} />
          <Route path="/certificates" element={<Certificates />} />
          <Route path="/schedule" element={<StudySchedule />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/*" element={<MainLayout />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

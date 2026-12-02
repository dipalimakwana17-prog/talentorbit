import {
  Activity,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChevronDown,
  FileText,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { Logo, Toasts } from "../components/ui";
import { useApp } from "../context/AppContext";
import type { Role } from "../types";

const menuByRole: Record<Role, [string, string, React.ElementType][]> = {
  candidate: [
    ["dashboard", "Overview", LayoutDashboard],
    ["profile", "My profile", UserRound],
    ["resume", "My resume", FileText],
    ["find-jobs", "Find jobs", Search],
    ["saved-jobs", "Saved jobs", Heart],
    ["applications", "My applications", BriefcaseBusiness],
    ["interviews", "Interviews", CalendarDays],
    ["messages", "Messages", MessageSquare],
    ["notifications", "Notifications", Bell],
    ["settings", "Account settings", Settings],
  ],
  recruiter: [
    ["dashboard", "Overview", LayoutDashboard],
    ["company", "Company profile", Building2],
    ["jobs/create", "Post a job", BriefcaseBusiness],
    ["jobs", "Manage jobs", FileText],
    ["applicants", "Applicants", Users],
    ["shortlisted", "Shortlisted", ShieldCheck],
    ["interviews", "Interviews", CalendarDays],
    ["messages", "Messages", MessageSquare],
    ["notifications", "Notifications", Bell],
    ["analytics", "Analytics", BarChart3],
    ["settings", "Account settings", Settings],
  ],
  admin: [
    ["dashboard", "Dashboard", LayoutDashboard],
    ["users", "Users management", Users],
    ["candidates", "Candidates", UserRound],
    ["recruiters", "Recruiters", ShieldCheck],
    ["companies", "Companies", Building2],
    ["jobs", "Job management", BriefcaseBusiness],
    ["job-approvals", "Job approvals", FileText],
    ["applications", "Applications", Activity],
    ["categories", "Categories & skills", Settings],
    ["reports", "Reports", ShieldCheck],
    ["analytics", "Analytics", BarChart3],
    ["activity-logs", "Activity logs", FileText],
    ["settings", "Settings", Settings],
  ],
};

export default function DashboardLayout({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  const { user, logout, notifications } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const label =
    menuByRole[role].find(([path]) => location.pathname.includes(`/${path}`))?.[1] || "Dashboard";
  return (
    <div className="dashboard-shell">
      <aside className={`dashboard-sidebar ${open ? "open" : ""}`}>
        <div className="side-brand">
          <Logo />
          <button onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <p className="side-label">{role} workspace</p>
        <nav>
          {menuByRole[role].map(([path, text, Icon]) => (
            <NavLink
              key={path}
              to={path === "find-jobs" ? "/jobs" : `/${role}/${path}`}
              onClick={() => setOpen(false)}
            >
              <Icon size={19} />
              <span>{text}</span>
              {text === "Notifications" && notifications.filter((n) => !n.read).length > 0 && (
                <i>{notifications.filter((n) => !n.read).length}</i>
              )}
            </NavLink>
          ))}
        </nav>
        <button
         className="logout-button header-logout"
          onClick={() => {
            logout();
            navigate("/login");
          }}
        >
          <LogOut size={19} />
          Log out
        </button>
      </aside>
      <div className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <button className="dash-menu" onClick={() => setOpen(true)}>
              <Menu />
            </button>
            <div>
              <span>{role} portal</span>
              <h1>{label}</h1>
            </div>
          </div>
          <div className="dash-user">
            <button
              className="notification-button"
              onClick={() => navigate(`/${role}/notifications`)}
            >
              <Bell size={19} />
              <i>{notifications.filter((n) => !n.read).length}</i>
            </button>
            <span className="avatar">
              {user?.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </span>
            <div>
              <strong>{user?.name}</strong>
              <small>{user?.title || role}</small>
            </div>
  <button
  type="button"
  onClick={async () => {
    await logout();
    navigate("/login");
  }}
 style={{
  position: "fixed",
  top: "18px",
  right: "20px",
  zIndex: 9999,
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  padding: "8px 12px",
  backgroundColor: "#ffffff",
  color: "#2563eb",
  border: "1px solid #dbeafe",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 500,
  boxShadow: "none",
}}
>
  <LogOut size={17} />
  Log out
</button>
            <ChevronDown size={17} />
          </div>
        </header>
        <div className="dashboard-content">
          <Outlet />
        </div>
      </div>
      <Toasts />
    </div>
  );
}

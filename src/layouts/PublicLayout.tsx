import { Bell, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useApp } from "../context/AppContext";
import { Button, Logo, Toasts } from "../components/ui";

const nav = [
  ["/", "Home"],
  ["/jobs", "Find jobs"],
  ["/companies", "Companies"],
  ["/blog", "Resources"],
  ["/about", "About"],
];

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { user, notifications } = useApp();
  const navigate = useNavigate();
  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="container nav-wrap">
          <Logo />
          <nav className={open ? "public-nav open" : "public-nav"}>
            {nav.map(([to, label]) => (
              <NavLink key={to} to={to} onClick={() => setOpen(false)}>
                {label}
              </NavLink>
            ))}
           {!user && (
  <div className="mobile-menu-actions">
    <Button variant="ghost" onClick={() => {
      setOpen(false);
      navigate("/login");
    }}>
      Log in
    </Button>
    <Button onClick={() => {
      setOpen(false);
      navigate("/register");
    }}>
      Get started
    </Button>
  </div>
)}
          </nav>
          <div className="nav-actions">
            {user ? (
              <>
                <button
                  className="notification-button"
                  onClick={() => navigate(`/${user.role}/notifications`)}
                >
                  <Bell size={19} />
                  <i>{notifications.filter((n) => !n.read).length}</i>
                </button>
                <Button onClick={() => navigate(`/${user.role}/dashboard`)}>Dashboard</Button>
              </>
            ) : (
              <>
                <Button variant="ghost" onClick={() => navigate("/login")}>
                  Log in
                </Button>
                <Button onClick={() => navigate("/register")}>Get started</Button>
              </>
            )}
            <button
              className="menu-button"
              onClick={() => setOpen(!open)}
              aria-label="Toggle navigation"
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <Logo />
            <p>Better careers start with better connections. Find work that fits your ambition.</p>
          </div>
          <div>
            <strong>For candidates</strong>
            <Link to="/jobs">Browse jobs</Link>
            <Link to="/companies">Companies</Link>
            <Link to="/blog">Career resources</Link>
          </div>
          <div>
            <strong>Company</strong>
            <Link to="/about">About us</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/privacy">Privacy</Link>
          </div>
          <div>
            <strong>Employers</strong>
            <Link to="/register">Post a job</Link>
            <Link to="/login">Recruiter login</Link>
            <Link to="/terms">Terms</Link>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© 2025 TalentFlow, Inc.</span>
          <span>Designed for meaningful work.</span>
        </div>
      </footer>
      <Toasts />
    </div>
  );
}

import { ArrowLeft, BriefcaseBusiness, Check, ShieldCheck, UserRound } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { Button, Logo } from "../components/ui";
import { useApp } from "../context/AppContext";
import { demoCredentials } from "../services";
import type { Role } from "../types";

export function LoginPage() {
  const { user, authLoading, login } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") || "");
  const [password, setPassword] = useState("demo123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
 if (authLoading) return <div>Loading...</div>;
 if (user) return <Navigate to={`/${user.role}/dashboard`} replace />;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const logged = await login(email, password);
      navigate(`/${logged.role}/dashboard`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  };
  const choose = (role: Role) => {
    setEmail(demoCredentials[role].email);
    setPassword(demoCredentials[role].password);
  };
  return (
    <AuthShell>
      <div className="auth-heading">
        <span>Welcome back</span>
        <h1>Sign in to TalentFlow</h1>
        <p>Continue your journey or manage your hiring workspace.</p>
      </div>
      <div className="demo-accounts">
        <strong>Try a demo account</strong>
        <div>
          {(["candidate", "recruiter", "admin"] as Role[]).map((role) => (
            <button onClick={() => choose(role)} key={role}>
              <span>
                {role === "candidate" ? (
                  <UserRound />
                ) : role === "recruiter" ? (
                  <BriefcaseBusiness />
                ) : (
                  <ShieldCheck />
                )}
              </span>
              <div>
                <strong>{role}</strong>
                <small>{demoCredentials[role].email}</small>
              </div>
            </button>
          ))}
        </div>
        <small>
          All demo accounts use password <b>demo123</b>
        </small>
      </div>
      <form className="auth-form" onSubmit={submit}>
        {error && <div className="form-error">{error}</div>}
        <label>
          Email address
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label>
          <span>
            Password <Link to="/forgot-password">Forgot password?</Link>
          </span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <Button type="submit" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <p className="auth-switch">
        New to TalentFlow? <Link to="/register">Create an account</Link>
      </p>
    </AuthShell>
  );
}

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-page">
      <aside>
        <Link to="/" className="back-home">
          <ArrowLeft />
          Back to home
        </Link>
        <div>
          <Logo />
          <blockquote>
            “The right opportunity doesn’t just change your work. It changes what you believe is
            possible.”
          </blockquote>
          <span>Join 120,000+ professionals building meaningful careers.</span>
        </div>
        <small>© 2025 TalentFlow</small>
      </aside>
      <main>{children}</main>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("candidate");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    const u = await register(name, email, password, role);
    navigate(`/${u.role}/dashboard`);
  };
  return (
    <AuthShell>
      <div className="auth-heading">
        <span>Start your journey</span>
        <h1>Create your account</h1>
        <p>Choose how you’ll use TalentFlow. You can update this later.</p>
      </div>
      <div className="role-picker">
        {(["candidate", "recruiter"] as Role[]).map((r) => (
          <button className={role === r ? "active" : ""} onClick={() => setRole(r)} key={r}>
            {r === "candidate" ? <UserRound /> : <BriefcaseBusiness />}
            <strong>{r === "candidate" ? "I’m looking for work" : "I’m hiring talent"}</strong>
            <small>
              {r === "candidate"
                ? "Discover and apply to great roles"
                : "Post jobs and meet candidates"}
            </small>
            <i>{role === r && <Check />}</i>
          </button>
        ))}
      </div>
      <form className="auth-form" onSubmit={submit}>
        {error && <div className="form-error">{error}</div>}
        <label>
          Full name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </label>
        <label>
          Email address
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label>
          Password
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
          />
        </label>
        <label className="checkbox">
          <input required type="checkbox" />I agree to the <Link to="/terms">Terms</Link> and{" "}
          <Link to="/privacy">Privacy Policy</Link>.
        </label>
        <Button type="submit">Create account</Button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthShell>
  );
}
export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  return (
    <AuthShell>
      <div className="auth-heading">
        <span>Account recovery</span>
        <h1>Reset your password</h1>
        <p>Enter your email and we’ll send you a secure reset link.</p>
      </div>
      {sent ? (
        <div className="success-state">
          <span>
            <Check />
          </span>
          <h3>Check your inbox</h3>
          <p>If an account exists for that email, a reset link is on its way.</p>
          <Link className="button button-primary" to="/login">
            Back to sign in
          </Link>
        </div>
      ) : (
        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <label>
            Email address
            <input required type="email" />
          </label>
          <Button type="submit">Send reset link</Button>
        </form>
      )}
    </AuthShell>
  );
}
export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [p, setP] = useState("");
  return (
    <AuthShell>
      <div className="auth-heading">
        <span>Choose a password</span>
        <h1>Create a new password</h1>
        <p>Use at least 6 characters and avoid previously used passwords.</p>
      </div>
      <form
        className="auth-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (p.length >= 6) navigate("/login");
        }}
      >
        <label>
          New password
          <input
            required
            type="password"
            minLength={6}
            value={p}
            onChange={(e) => setP(e.target.value)}
          />
        </label>
        <label>
          Confirm password
          <input required type="password" minLength={6} />
        </label>
        <Button type="submit">Update password</Button>
      </form>
    </AuthShell>
  );
}

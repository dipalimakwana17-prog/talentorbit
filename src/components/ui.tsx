import {
  Bookmark,
  BriefcaseBusiness,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import type { Job } from "../types";
import { useApp } from "../context/AppContext";

export const Button = ({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) => (
  <button className={`button button-${variant} ${className}`} {...props}>
    {children}
  </button>
);

export const Badge = ({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: string;
}) => <span className={`badge badge-${tone}`}>{children}</span>;

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="logo" aria-label="TalentFlow home">
      <span className="logo-mark">
        <BriefcaseBusiness size={20} />
      </span>
      {!compact && (
        <span>
          Talent<span>Flow</span>
        </span>
      )}
    </Link>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "Selected" || status === "active" || status === "approved"
      ? "success"
      : status === "Rejected" || status === "Withdrawn" || status === "suspended"
        ? "danger"
        : status === "Shortlisted" || status === "Interview Scheduled"
          ? "purple"
          : status === "pending" || status === "paused"
            ? "warning"
            : "blue";
  return <Badge tone={tone}>{status}</Badge>;
}

export function JobCard({ job, compact = false }: { job: Job; compact?: boolean }) {
  const { savedJobs, toggleSaved, user } = useApp();
  const navigate = useNavigate();
  const saved = savedJobs.includes(job.id);
  return (
    <article className={`job-card ${compact ? "compact" : ""}`}>
      <div className="job-card-top">
        <div className="company-logo">{job.logo}</div>
        <button
          className={`icon-button ${saved ? "saved" : ""}`}
          onClick={() => toggleSaved(job.id)}
          aria-label={saved ? "Remove saved job" : "Save job"}
        >
          <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div>
        <p className="job-company">{job.company}</p>
        <Link to={`/jobs/${job.id}`} className="job-title">
          {job.title}
        </Link>
      </div>
      <div className="job-meta">
        <span>
          <MapPin size={15} />
          {job.location}
        </span>
        <span>{job.salary}</span>
      </div>
      <div className="badge-row">
        <Badge tone="blue">{job.workplace}</Badge>
        <Badge>{job.type}</Badge>
        <Badge>{job.experience}</Badge>
      </div>
      {!compact && <p className="job-description">{job.description.slice(0, 115)}…</p>}
      <div className="job-card-footer">
        <span>{job.posted}</span>
        <div>
          <Button variant="ghost" onClick={() => navigate(`/jobs/${job.id}`)}>
            Details
          </Button>
          <Button
            onClick={() =>
              navigate(
                user?.role === "candidate"
                  ? `/jobs/${job.id}?apply=true`
                  : user
                    ? `/${user.role}/dashboard`
                    : "/login",
              )
            }
          >
            Apply now
          </Button>
        </div>
      </div>
    </article>
  );
}

export function StatCard({
  label,
  value,
  change,
  icon: Icon,
  tone = "blue",
}: {
  label: string;
  value: string | number;
  change?: string;
  icon: React.ElementType;
  tone?: string;
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon tone-${tone}`}>
        <Icon size={21} />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        {change && <small>{change}</small>}
      </div>
    </div>
  );
}

export function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? "modal-wide" : ""}`} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  text,
  onConfirm,
  onClose,
}: {
  title: string;
  text: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="modal-copy">{text}</p>
      <div className="modal-actions">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          Confirm
        </Button>
      </div>
    </Modal>
  );
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <div>
        <Check size={26} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function Pagination({
  page,
  pages,
  setPage,
}: {
  page: number;
  pages: number;
  setPage: (n: number) => void;
}) {
  return (
    <div className="pagination">
      <button disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Previous page">
        <ChevronLeft size={18} />
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button className={n === page ? "active" : ""} onClick={() => setPage(n)} key={n}>
          {n}
        </button>
      ))}
      <button disabled={page === pages} onClick={() => setPage(page + 1)} aria-label="Next page">
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

export function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div className={`toast toast-${toast.tone}`} key={toast.id}>
          <Check size={18} />
          {toast.message}
        </div>
      ))}
    </div>
  );
}

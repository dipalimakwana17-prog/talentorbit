import {
  Activity,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  Clock3,
  Download,
  Eye,
  FileText,
  Mail,
  MessageSquare,
  MoreHorizontal,
  Pause,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  TrendingUp,
  UploadCloud,
  UserCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  JobCard,
  Modal,
  StatCard,
  StatusBadge,
} from "../components/ui";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";
import { companies } from "../mock/data";
import type { Application, ApplicationStatus, Interview, Job } from "../types";

const titleCase = (s: string) =>
  s
    .split("-")
    .map((x) => x[0]?.toUpperCase() + x.slice(1))
    .join(" ");

const downloadCsv = (name: string, rows: string[][]) => {
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
};

export function CandidatePage() {
  const location = useLocation();
  const section = location.pathname.split("/")[2] || "dashboard";
  if (section === "dashboard") return <CandidateOverview />;
  if (section === "profile") return <CandidateProfile />;
  if (section === "resume") return <ResumePage />;
  if (section === "saved-jobs") return <SavedJobs />;
  if (section === "applications") return <CandidateApplications />;
  if (section === "interviews") return <InterviewsPage />;
  if (section === "messages") return <MessagesPage />;
  if (section === "notifications") return <NotificationsPage />;
  if (section === "settings") return <SettingsPage />;
  return <EmptyState title="Page not found" text="This dashboard page is not available." />;
}

function CandidateOverview() {
  const { user, jobs, applications, interviews, notifications } = useApp();
  const mine = applications.filter((a) => a.candidateId === user?.id);
  const stats = [
    ["Total applications", mine.length, BriefcaseBusiness, "blue"],
    ["Under review", mine.filter((a) => a.status === "Under Review").length, Clock3, "amber"],
    ["Shortlisted", mine.filter((a) => a.status === "Shortlisted").length, UserCheck, "purple"],
    [
      "Interviews",
      mine.filter((a) => a.status === "Interview Scheduled").length,
      CalendarDays,
      "teal",
    ],
  ];
  return (
    <>
      <div className="welcome-banner">
        <div>
          <span>Good morning, {user?.name.split(" ")[0]}</span>
          <h2>Your next opportunity is closer than you think.</h2>
          <p>Your profile is getting noticed. Keep the momentum going.</p>
          <Link className="button button-primary" to="/jobs">
            Explore jobs
          </Link>
        </div>
        <div className="profile-ring">
          <svg viewBox="0 0 36 36">
            <path d="M18 2.1a15.9 15.9 0 1 1 0 31.8 15.9 15.9 0 1 1 0-31.8" />
            <path
              className="progress"
              strokeDasharray="82 100"
              d="M18 2.1a15.9 15.9 0 1 1 0 31.8 15.9 15.9 0 1 1 0-31.8"
            />
          </svg>
          <strong>82%</strong>
          <span>Profile complete</span>
        </div>
      </div>
      <div className="stats-grid">
        {stats.map(([l, v, I, t]) => (
          <StatCard
            key={String(l)}
            label={String(l)}
            value={Number(v)}
            icon={I as React.ElementType}
            tone={String(t)}
          />
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel panel-wide">
          <div className="panel-head">
            <div>
              <h3>Recommended for you</h3>
              <p>Based on your profile and interests</p>
            </div>
            <Link to="/jobs">View all</Link>
          </div>
          <div className="mini-job-list">
            {jobs
              .filter((j) => j.featured)
              .slice(0, 3)
              .map((j) => (
                <JobCard job={j} compact key={j.id} />
              ))}
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Upcoming interviews</h3>
              <p>Your scheduled conversations</p>
            </div>
            <Link to="/candidate/interviews">View all</Link>
          </div>
          {interviews.slice(0, 2).map((i) => (
            <div className="interview-mini" key={i.id}>
              <div className="date-tile">
                <strong>{i.date.slice(-2)}</strong>
                <span>{new Date(i.date + "T12:00:00").toLocaleDateString("en-US", { month: "short" }).toUpperCase()}</span>
              </div>
              <div>
                <strong>{i.jobTitle}</strong>
                <span>
                  {i.time} · {i.type}
                </span>
              </div>
            </div>
          ))}
        </section>
        <section className="panel panel-wide">
          <div className="panel-head">
            <div>
              <h3>Recent applications</h3>
              <p>Track your latest progress</p>
            </div>
            <Link to="/candidate/applications">View all</Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Applied</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {mine.slice(0, 4).map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{a.jobTitle}</strong>
                      <small>{a.company}</small>
                    </td>
                    <td>{a.appliedAt}</td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                    <td>
                      <Link to={`/candidate/applications/${a.id}`}>View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Updates</h3>
              <p>Latest activity</p>
            </div>
            <Link to="/candidate/notifications">All</Link>
          </div>
          {notifications.slice(0, 4).map((n) => (
            <div className="notification-mini" key={n.id}>
              <span>
                <Activity size={16} />
              </span>
              <div>
                <strong>{n.title}</strong>
                <p>{n.message}</p>
                <small>{n.time}</small>
              </div>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}

function CandidateProfile() {
  const { user, updateProfile } = useApp();
  const [name, setName] = useState(user?.name || "");
  const [title, setTitle] = useState(user?.title || "");
  const [location, setLocation] = useState(user?.location || "");
  const [skills, setSkills] = useState(user?.skills?.join(", ") || "");
  return (
    <div className="content-narrow">
      <section className="profile-hero-card">
        <div className="avatar large">
          {name
            .split(" ")
            .map((x) => x[0])
            .join("")
            .slice(0, 2)}
        </div>
        <div>
          <h2>{name}</h2>
          <p>
            {title} · {location}
          </p>
        </div>
        <label className="button button-secondary">
          Change photo
          <input type="file" accept="image/*" hidden />
        </label>
      </section>
      <form
        className="panel profile-form"
        onSubmit={(e) => {
          e.preventDefault();
          updateProfile({
            name,
            title,
            location,
            skills: skills
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean),
          });
        }}
      >
        <div className="panel-head">
          <div>
            <h3>Personal information</h3>
            <p>Keep your profile current to improve recommendations.</p>
          </div>
        </div>
        <div className="form-grid">
          <label>
            Full name
            <input required value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Professional title
            <input required value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label>
            Email
            <input readOnly value={user?.email || ""} />
          </label>
          <label>
            Location
            <input value={location} onChange={(e) => setLocation(e.target.value)} />
          </label>
          <label className="full">
            Professional summary
            <textarea
              rows={5}
              defaultValue="Frontend developer focused on accessible, high-quality product experiences. I enjoy bridging design and engineering to ship work that feels considered."
            />
          </label>
          <label className="full">
            Skills (comma separated)
            <input value={skills} onChange={(e) => setSkills(e.target.value)} />
          </label>
        </div>
        <div className="form-actions">
          <Button type="submit">Save changes</Button>
        </div>
      </form>
      <ProfileSection
        title="Work experience"
        items={["Frontend Developer · Brightside Studio", "Junior Developer · Orbit Works"]}
      />
      <ProfileSection title="Education" items={["B.S. Computer Science · UC Berkeley"]} />
      <ProfileSection
        title="Certifications & portfolio"
        items={["AWS Certified Cloud Practitioner", "mayathompson.design"]}
      />
    </div>
  );
}
function ProfileSection({ title, items }: { title: string; items: string[] }) {
  const { toast } = useApp();
  return (
    <section className="panel profile-section">
      <div className="panel-head">
        <h3>{title}</h3>
        <Button variant="secondary" onClick={() => toast(`${title} editor opened.`)}>
          <Plus size={16} /> Add
        </Button>
      </div>
      {items.map((x) => (
        <div key={x}>
          <span className="timeline-dot" />
          <strong>{x}</strong>
          <button onClick={() => toast("Item editor opened.")}>Edit</button>
        </div>
      ))}
    </section>
  );
}

function ResumePage() {
  const { toast } = useApp();
  const [file, setFile] = useState("Maya-Thompson-Resume.pdf");
  return (
    <div className="content-narrow">
      <section className="panel resume-card">
        <div className="resume-preview">
          <FileText size={52} />
          <span>PDF</span>
        </div>
        <div>
          <Badge tone="success">Primary resume</Badge>
          <h2>{file}</h2>
          <p>Uploaded May 18, 2025 · 1.2 MB</p>
          <div>
            <Button variant="secondary" onClick={() => toast("Resume preview opened.")}>
              <Eye />
              Preview
            </Button>
            <Button variant="secondary" onClick={() => toast("Demo resume downloaded.")}>
              <Download />
              Download
            </Button>
          </div>
        </div>
      </section>
      <label className="upload-box">
        <UploadCloud />
        <strong>Upload a new resume</strong>
        <span>PDF or DOCX, up to 5 MB</span>
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={(e) => {
            const name = e.target.files?.[0]?.name;
            if (name) {
              setFile(name);
              toast("New resume uploaded.");
            }
          }}
        />
      </label>
    </div>
  );
}

function SavedJobs() {
  const { jobs, savedJobs } = useApp();
  const saved = jobs.filter((j) => savedJobs.includes(j.id));
  return (
    <>
      <div className="page-actions">
        <div>
          <h2>{saved.length} saved opportunities</h2>
          <p>Roles you’ve bookmarked for later.</p>
        </div>
        <Link className="button button-primary" to="/jobs">
          Find more jobs
        </Link>
      </div>
      {saved.length ? (
        <div className="job-grid">
          {saved.map((j) => (
            <JobCard job={j} key={j.id} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No saved jobs"
          text="Bookmark interesting roles and they’ll appear here."
          action={
            <Link className="button button-primary" to="/jobs">
              Explore jobs
            </Link>
          }
        />
      )}
    </>
  );
}

function CandidateApplications() {
  const { applications, user, withdraw } = useApp();
  const location = useLocation();
  const id = location.pathname.split("/")[3];
  const [confirm, setConfirm] = useState<string | null>(null);
  const [status, setStatus] = useState("All statuses");
  const mine = applications.filter(
    (a) => a.candidateId === user?.id && (status === "All statuses" || a.status === status),
  );
  const selected = id ? mine.find((a) => a.id === id) : null;
  if (selected)
    return (
      <ApplicationDetail
        application={selected}
        onWithdraw={() => setConfirm(selected.id)}
        confirm={confirm}
        close={() => setConfirm(null)}
        withdraw={withdraw}
      />
    );
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h3>Application history</h3>
          <p>Every role and every update, in one place.</p>
        </div>
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option>All statuses</option>
          <option>Under Review</option>
          <option>Shortlisted</option>
          <option>Interview Scheduled</option>
          <option>Rejected</option>
        </select>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Job</th>
              <th>Application ID</th>
              <th>Applied</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {mine.map((a) => (
              <tr key={a.id}>
                <td>
                  <strong>{a.jobTitle}</strong>
                  <small>{a.company}</small>
                </td>
                <td>{a.id}</td>
                <td>{a.appliedAt}</td>
                <td>
                  <StatusBadge status={a.status} />
                </td>
                <td>
                  <Link to={`/candidate/applications/${a.id}`}>View details</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function ApplicationDetail({
  application,
  onWithdraw,
  confirm,
  close,
  withdraw,
}: {
  application: Application;
  onWithdraw: () => void;
  confirm: string | null;
  close: () => void;
  withdraw: (id: string) => void;
}) {
  const { toast } = useApp();
  const statuses = ["Applied", "Under Review", "Shortlisted", "Interview Scheduled", "Selected"];
  const current = Math.max(0, statuses.indexOf(application.status));
  return (
    <div className="content-narrow">
      <Link to="/candidate/applications" className="back-link">
        ← Back to applications
      </Link>
      <section className="panel application-detail-head">
        <div>
          <Badge tone="blue">{application.id}</Badge>
          <h2>{application.jobTitle}</h2>
          <p>
            {application.company} · Applied {application.appliedAt}
          </p>
        </div>
        <StatusBadge status={application.status} />
      </section>
      <section className="panel">
        <div className="panel-head">
          <h3>Application progress</h3>
        </div>
        <div className="status-timeline">
          {statuses.map((s, i) => (
            <div
              className={i <= current && application.status !== "Rejected" ? "done" : ""}
              key={s}
            >
              <i>{i < current ? <Check /> : i + 1}</i>
              <div>
                <strong>{s}</strong>
                <small>{i <= current ? "Completed" : "Pending"}</small>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <h3>Submitted information</h3>
        <p>Your primary resume and profile were shared with {application.company}.</p>
        <Button variant="secondary" onClick={() => toast("Submitted application preview opened.")}>
          View submitted application
        </Button>
        {!["Rejected", "Withdrawn", "Selected"].includes(application.status) && (
          <Button variant="danger" onClick={onWithdraw}>
            Withdraw application
          </Button>
        )}
      </section>
      {confirm && (
        <ConfirmDialog
          title="Withdraw application?"
          text="This action will notify the recruiter and cannot be undone."
          onClose={close}
          onConfirm={() => withdraw(application.id)}
        />
      )}
    </div>
  );
}

export function InterviewsPage() {
  const { interviews, user } = useApp();
  return (
    <div className="dashboard-grid">
      <section className="panel panel-wide">
        <div className="panel-head">
          <div>
            <h3>Upcoming interviews</h3>
            <p>Prepare and join scheduled conversations.</p>
          </div>
        </div>
        {interviews.slice(0, 5).map((i) => (
          <div className="interview-row" key={i.id}>
            <div className="date-tile">
              <strong>{i.date.slice(-2)}</strong>
              <span>{new Date(i.date + "T12:00:00").toLocaleDateString("en-US", { month: "short" }).toUpperCase()}</span>
            </div>
            <div>
              <strong>{i.jobTitle}</strong>
              <span>
                {user?.role === "recruiter" ? i.candidateName : "Northstar Labs"} · {i.type}
              </span>
            </div>
            <div>
              <strong>{i.time}</strong>
              <small>45 minutes</small>
            </div>
            <a
              className="button button-primary"
              href={`https://${i.link}`}
              target="_blank"
              rel="noreferrer"
            >
              Join meeting
            </a>
          </div>
        ))}
      </section>
      <section className="panel">
        <div className="panel-head">
          <h3>Interview tips</h3>
        </div>
        <ul className="check-list">
          <li>
            <Check />
            Test your camera and microphone
          </li>
          <li>
            <Check />
            Review the role and company
          </li>
          <li>
            <Check />
            Prepare thoughtful questions
          </li>
          <li>
            <Check />
            Join five minutes early
          </li>
        </ul>
      </section>
    </div>
  );
}

export function MessagesPage() {
  const { messages, sendMessage } = useApp();
  const [active, setActive] = useState("conv1");
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const conversations = Array.from({ length: 10 }, (_, i) => ({
    id: `conv${i + 1}`,
    name: i % 2 ? "Sofia Chen" : "Daniel Kim",
    role: i % 2 ? "Candidate · Product Designer" : "Recruiter · Northstar Labs",
    unread: i < 3,
  }));
  const current = messages.filter((m) => m.conversationId === active);
  const shownConversations = conversations.filter((conversation) =>
    `${conversation.name} ${conversation.role}`.toLowerCase().includes(search.toLowerCase()),
  );
 const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage(active, text.trim());
    setText("");
  };
  return (
    <div className="messaging">
      <aside>
        <div className="message-search">
          <Search />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search conversations"
          />
        </div>
        {shownConversations.map((c) => (
          <button
            className={active === c.id ? "active" : ""}
            onClick={() => setActive(c.id)}
            key={c.id}
          >
            <span className="avatar">
              {c.name
                .split(" ")
                .map((x) => x[0])
                .join("")}
            </span>
            <div>
              <strong>{c.name}</strong>
              <small>{c.role}</small>
              <p>
                {messages.filter((m) => m.conversationId === c.id).at(-1)?.text ||
                  "Start a conversation"}
              </p>
            </div>
            {c.unread && <i />}
          </button>
        ))}
      </aside>
      <section>
        <header>
          <span className="avatar">
            {conversations
              .find((c) => c.id === active)
              ?.name.split(" ")
              .map((x) => x[0])
              .join("")}
          </span>
          <div>
            <strong>{conversations.find((c) => c.id === active)?.name}</strong>
            <small>Active now</small>
          </div>
        </header>
        <div className="chat-body">
          {current.length ? (
            current.map((m) => (
              <div className={`chat-bubble ${m.sender}`} key={m.id}>
                <p>{m.text}</p>
                <span>{m.time}</span>
              </div>
            ))
          ) : (
            <EmptyState title="Start the conversation" text="Send a message to connect." />
          )}
        </div>
        <form onSubmit={submit}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a message…"
          />
          <Button type="submit" aria-label="Send message">
            <Send size={18} />
          </Button>
        </form>
      </section>
    </div>
  );
}

export function NotificationsPage() {
  const { notifications, markNotification, deleteNotification } = useApp();
  const [filter, setFilter] = useState("all");
  const shown = notifications.filter((n) => filter === "all" || !n.read);
  return (
    <section className="panel notification-panel">
      <div className="panel-head">
        <div className="tabs">
          <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>
            All
          </button>
          <button
            className={filter === "unread" ? "active" : ""}
            onClick={() => setFilter("unread")}
          >
            Unread
          </button>
        </div>
        <Button variant="ghost" onClick={() => markNotification()}>
          Mark all as read
        </Button>
      </div>
      {shown.length ? (
        shown.map((n) => (
          <div className={`notification-row ${n.read ? "" : "unread"}`} key={n.id}>
            <span>
              <Activity />
            </span>
            <div>
              <strong>{n.title}</strong>
              <p>{n.message}</p>
              <small>{n.time}</small>
            </div>
            <div>
              {!n.read && <button onClick={() => markNotification(n.id)}>Mark read</button>}
              <button onClick={() => deleteNotification(n.id)} aria-label="Delete notification">
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        ))
      ) : (
        <EmptyState title="You’re all caught up" text="New updates will appear here." />
      )}
    </section>
  );
}

function SettingsPage() {
  const { user, toast } = useApp();
  return (
    <div className="content-narrow">
      <section className="panel profile-form">
        <div className="panel-head">
          <div>
            <h3>Account settings</h3>
            <p>Manage your login and communication preferences.</p>
          </div>
        </div>
        <div className="form-grid">
          <label>
            Email address
            <input value={user?.email || ""} readOnly />
          </label>
          <label>
            Time zone
            <select>
              <option>Pacific Time (PT)</option>
              <option>Eastern Time (ET)</option>
            </select>
          </label>
        </div>
        <h4>Notifications</h4>
        {["Application updates", "New messages", "Recommended jobs", "Weekly career digest"].map(
          (x) => (
            <label className="switch-row" key={x}>
              <span>
                <strong>{x}</strong>
                <small>Receive important {x.toLowerCase()}.</small>
              </span>
              <input type="checkbox" defaultChecked />
            </label>
          ),
        )}
        <div className="form-actions">
          <Button onClick={() => toast("Preferences saved.")}>Save preferences</Button>
        </div>
      </section>
      <section className="panel danger-zone">
        <h3>Danger zone</h3>
        <p>Deleting your account permanently removes your profile and history.</p>
        <Button
          variant="danger"
          onClick={() => toast("Account deletion requires email confirmation.", "error")}
        >
          Delete account
        </Button>
      </section>
    </div>
  );
}

export function RecruiterPage() {
  const location = useLocation();
  const section = location.pathname.split("/")[2] || "dashboard";
  if (section === "dashboard") return <RecruiterOverview />;
  if (section === "company") return <CompanyEditor />;
  if (section === "jobs" && location.pathname.endsWith("/create")) return <JobEditor />;
  if (section === "jobs" && location.pathname.endsWith("/edit")) return <JobEditor />;
  if (section === "jobs" && location.pathname.endsWith("/applicants")) return <ApplicantsPage />;
  if (section === "jobs") return <ManageJobs />;
  if (section === "applicants" || section === "shortlisted" || section === "candidates")
    return <ApplicantsPage shortlisted={section === "shortlisted"} />;
  if (section === "interviews") return <RecruiterInterviews />;
  if (section === "messages") return <MessagesPage />;
  if (section === "notifications") return <NotificationsPage />;
  if (section === "analytics") return <AnalyticsPage />;
  if (section === "settings") return <SettingsPage />;
  return <EmptyState title={titleCase(section)} text="This workspace is ready for your team." />;
}

function RecruiterOverview() {
  const { jobs, applications, interviews } = useApp();
  const ownJobs = jobs.filter((j) => j.companyId === "c1");
  const recent = applications.slice(0, 5);
  return (
    <>
      <div className="page-actions">
        <div>
          <h2>Hiring overview</h2>
          <p>Here’s what’s happening across your open roles.</p>
        </div>
        <Link className="button button-primary" to="/recruiter/jobs/create">
          <Plus />
          Post a job
        </Link>
      </div>
      <div className="stats-grid">
        {[
          [
            "Active jobs",
            ownJobs.filter((j) => j.status === "active").length,
            BriefcaseBusiness,
            "blue",
          ],
          ["Total applicants", applications.length, Users, "purple"],
          [
            "Shortlisted",
            applications.filter((a) => a.status === "Shortlisted").length,
            UserCheck,
            "teal",
          ],
          ["Interviews", interviews.length, CalendarDays, "amber"],
        ].map(([l, v, I, t]) => (
          <StatCard
            key={String(l)}
            label={String(l)}
            value={Number(v)}
            icon={I as React.ElementType}
            tone={String(t)}
          />
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel panel-wide">
          <div className="panel-head">
            <div>
              <h3>Application volume</h3>
              <p>Last 7 days</p>
            </div>
            <select>
              <option>This week</option>
              <option>This month</option>
            </select>
          </div>
          <BarChart />
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Hiring funnel</h3>
              <p>Conversion by stage</p>
            </div>
          </div>
          <div className="funnel">
            {[
              ["Applied", 148, 100],
              ["Screened", 92, 72],
              ["Shortlisted", 45, 48],
              ["Interviewed", 22, 31],
              ["Hired", 8, 18],
            ].map(([l, n, w]) => (
              <div key={String(l)}>
                <span>
                  {l}
                  <strong>{n}</strong>
                </span>
                <i>
                  <b style={{ width: `${w}%` }} />
                </i>
              </div>
            ))}
          </div>
        </section>
        <section className="panel panel-full">
          <div className="panel-head">
            <div>
              <h3>Recent applications</h3>
              <p>Latest candidates across your jobs</p>
            </div>
            <Link to="/recruiter/applicants">View all</Link>
          </div>
          <ApplicantTable applications={recent} />
        </section>
      </div>
    </>
  );
}
function BarChart() {
  const vals = [42, 58, 45, 75, 62, 88, 71];
  return (
    <div className="bar-chart">
      {vals.map((v, i) => (
        <div key={i}>
          <span style={{ height: `${v}%` }}>
            <i>{v}</i>
          </span>
          <small>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}</small>
        </div>
      ))}
    </div>
  );
}

function CompanyEditor() {
  const { toast } = useApp();
  return (
    <form
      className="content-narrow"
      onSubmit={(e) => {
        e.preventDefault();
        toast("Company profile updated.");
      }}
    >
      <section className="profile-hero-card">
        <div className="company-logo xl">NL</div>
        <div>
          <h2>Northstar Labs</h2>
          <p>Software · San Francisco, CA</p>
        </div>
        <label className="button button-secondary">
          Change logo
          <input type="file" hidden />
        </label>
      </section>
      <section className="panel profile-form">
        <div className="form-grid">
          <label>
            Company name
            <input defaultValue="Northstar Labs" />
          </label>
          <label>
            Industry
            <select defaultValue="Software">
              <option>Software</option>
              <option>Fintech</option>
            </select>
          </label>
          <label>
            Company size
            <select>
              <option>201–500 employees</option>
            </select>
          </label>
          <label>
            Website
            <input defaultValue="https://northstarlabs.example" />
          </label>
          <label className="full">
            Company description
            <textarea rows={6} defaultValue={companies[0].description} />
          </label>
        </div>
        <div className="form-actions">
          <Button type="submit">Save company</Button>
        </div>
      </section>
    </form>
  );
}

function JobEditor() {
  const route = useLocation();
  const id = route.pathname.split("/")[3];
  const { jobs, addJob, updateJob, toast } = useApp();
  const navigate = useNavigate();
  const existing = jobs.find((j) => j.id === id);
  const [title, setTitle] = useState(existing?.title || "");
  const [description, setDescription] = useState(existing?.description || "");
  const [location, setLocation] = useState(existing?.location || "");
  const [salary, setSalary] = useState(existing?.salary || "");
  const [type, setType] = useState(existing?.type || "Full-time");
  const [workplace, setWorkplace] = useState<Job["workplace"]>(existing?.workplace || "Hybrid");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title,
      description,
      location,
      salary,
      type,
      workplace,
      salaryMin: Number(salary.match(/\d+/)?.[0] || 100),
      skills: ["Communication", "Problem solving"],
      requirements: ["3+ years relevant experience", "Strong communication skills"],
      responsibilities: ["Own projects end to end", "Collaborate across teams"],
      experience: "Mid level",
      category: "Engineering",
    };
    if (existing) updateJob(existing.id, data);
    else await addJob(data);
    navigate("/recruiter/jobs");
  };
  return (
    <form className="content-narrow job-editor" onSubmit={submit}>
      <div className="page-actions">
        <div>
          <h2>{existing ? "Edit job" : "Create a new job"}</h2>
          <p>Share the role, team and impact candidates can expect.</p>
        </div>
        <Button variant="secondary" type="button" onClick={() => navigate("/recruiter/jobs")}>
          Cancel
        </Button>
      </div>
      <section className="panel profile-form">
        <h3>Role details</h3>
        <div className="form-grid">
          <label className="full">
            Job title
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior Product Designer"
            />
          </label>
          <label>
            Location
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, state or Remote"
            />
          </label>
          <label>
            Work style
            <select
              value={workplace}
              onChange={(e) => setWorkplace(e.target.value as Job["workplace"])}
            >
              <option>Remote</option>
              <option>Hybrid</option>
              <option>On-site</option>
            </select>
          </label>
          <label>
            Employment type
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option>Full-time</option>
              <option>Contract</option>
              <option>Part-time</option>
            </select>
          </label>
          <label>
            Salary range
            <input
              required
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              placeholder="$120k – $150k"
            />
          </label>
          <label className="full">
            Role description
            <textarea
              required
              rows={7}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the opportunity and its impact…"
            />
          </label>
          <label className="full">
            Required skills
            <input
              defaultValue={existing?.skills.join(", ") || "React, TypeScript, Collaboration"}
            />
          </label>
        </div>
      </section>
      <section className="panel profile-form">
        <h3>Application settings</h3>
        <div className="form-grid">
          <label>
            Application deadline
            <input type="date" defaultValue="2025-07-31" />
          </label>
          <label>
            Open positions
            <input type="number" min="1" defaultValue="1" />
          </label>
        </div>
        <label className="checkbox">
          <input type="checkbox" defaultChecked />
          Send me an email for each new application
        </label>
      </section>
      <div className="sticky-actions">
        <Button
          variant="secondary"
          type="button"
          onClick={() => {
            if (!title.trim()) return toast("Add a job title before saving a draft.", "error");
            if (existing)
              updateJob(existing.id, {
                title,
                description,
                location,
                salary,
                type,
                workplace,
                status: "paused",
              });
            else
              addJob({ title, description, location, salary, type, workplace, status: "paused" });
            navigate("/recruiter/jobs");
          }}
        >
          Save as draft
        </Button>
        <Button type="submit">{existing ? "Save changes" : "Publish job"}</Button>
      </div>
    </form>
  );
}

function ManageJobs() {
  const { jobs, updateJob, deleteJob } = useApp();
  const [confirm, setConfirm] = useState<string | null>(null);
  const own = jobs.filter((j) => j.companyId === "c1");
  return (
    <>
      <div className="page-actions">
        <div>
          <h2>{own.length} job postings</h2>
          <p>Publish, pause and manage your open roles.</p>
        </div>
        <Link className="button button-primary" to="/recruiter/jobs/create">
          <Plus />
          Post a job
        </Link>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Job</th>
                <th>Status</th>
                <th>Applicants</th>
                <th>Expires</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {own.map((j) => (
                <tr key={j.id}>
                  <td>
                    <strong>{j.title}</strong>
                    <small>
                      {j.location} · {j.type}
                    </small>
                  </td>
                  <td>
                    <StatusBadge status={j.status} />
                  </td>
                  <td>
                    <Link to={`/recruiter/jobs/${j.id}/applicants`}>{j.applicants} applicants</Link>
                  </td>
                  <td>{j.expiresIn} days</td>
                  <td>
                    <div className="table-actions">
                      <Link
                        className="icon-button"
                        to={`/recruiter/jobs/${j.id}/edit`}
                        aria-label="Edit"
                      >
                        <FileText size={17} />
                      </Link>
                      <button
                        className="icon-button"
                        onClick={() =>
                          updateJob(j.id, { status: j.status === "active" ? "paused" : "active" })
                        }
                        aria-label="Pause or publish"
                      >
                        <Pause size={17} />
                      </button>
                      <button
                        className="icon-button danger"
                        onClick={() => setConfirm(j.id)}
                        aria-label="Delete"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {confirm && (
        <ConfirmDialog
          title="Delete job posting?"
          text="This removes the role from search and cannot be undone."
          onClose={() => setConfirm(null)}
          onConfirm={() => deleteJob(confirm)}
        />
      )}
    </>
  );
}

function ApplicantsPage({ shortlisted = false }: { shortlisted?: boolean }) {
  const { applications } = useApp();
  const route = useLocation();
  const id = route.pathname.includes("/jobs/") ? route.pathname.split("/")[3] : undefined;
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(shortlisted ? "Shortlisted" : "All");
  const [selected, setSelected] = useState<Application | null>(null);
  const list = applications.filter(
    (a) =>
      (!id || a.jobId === id) &&
      (status === "All" || a.status === status) &&
      a.candidateName.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="page-actions">
        <div>
          <h2>{shortlisted ? "Shortlisted candidates" : "All applicants"}</h2>
          <p>Review profiles and move candidates through your pipeline.</p>
        </div>
        <Button
          variant="secondary"
          onClick={() =>
            downloadCsv("talentflow-applicants.csv", [
              ["Candidate", "Role", "Applied", "Status"],
              ...list.map((item) => [
                item.candidateName,
                item.jobTitle,
                item.appliedAt,
                item.status,
              ]),
            ])
          }
        >
          <Download />
          Export
        </Button>
      </div>
      <section className="panel">
        <div className="table-toolbar">
          <label>
            <Search />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search candidates"
            />
          </label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>All</option>
            {["Applied", "Under Review", "Shortlisted", "Interview Scheduled", "Rejected"].map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
        </div>
        <ApplicantTable applications={list} onSelect={setSelected} />
      </section>
      {selected && <CandidateModal application={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
function ApplicantTable({
  applications,
  onSelect,
}: {
  applications: Application[];
  onSelect?: (a: Application) => void;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Candidate</th>
            <th>Role</th>
            <th>Applied</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {applications.map((a) => (
            <tr key={a.id}>
              <td>
                <div className="person-cell">
                  <span className="avatar">
                    {a.candidateName
                      .split(" ")
                      .map((x) => x[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <div>
                    <strong>{a.candidateName}</strong>
                    <small>
                      {
                        ["5 years experience", "Product design specialist", "React & TypeScript"][
                          Number(a.id.slice(-1)) % 3
                        ]
                      }
                    </small>
                  </div>
                </div>
              </td>
              <td>{a.jobTitle}</td>
              <td>{a.appliedAt}</td>
              <td>
                <StatusBadge status={a.status} />
              </td>
              <td>
                <Button variant="ghost" onClick={() => onSelect?.(a)}>
                  Review
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function CandidateModal({
  application,
  onClose,
}: {
  application: Application;
  onClose: () => void;
}) {
  const { updateApplication, toast } = useApp();
  const [schedule, setSchedule] = useState(false);
  return (
    <Modal title="Candidate profile" onClose={onClose} wide>
      <div className="candidate-profile-head">
        <span className="avatar large">
          {application.candidateName
            .split(" ")
            .map((x) => x[0])
            .join("")
            .slice(0, 2)}
        </span>
        <div>
          <h2>{application.candidateName}</h2>
          <p>Frontend Developer · San Francisco, CA</p>
          <div className="badge-row">
            <Badge>React</Badge>
            <Badge>TypeScript</Badge>
            <Badge>Figma</Badge>
          </div>
        </div>
        <Button variant="secondary" onClick={async () => { if (!application.resumeUrl) { toast("No resume uploaded for this application."); return; } const { data, error } = await supabase.storage.from("resumes").createSignedUrl(application.resumeUrl, 60); if (error) { toast(error.message); return; } window.open(data.signedUrl, "_blank", "noopener,noreferrer"); }}>
          <Download />
          Resume
        </Button>
      </div>
      <div className="candidate-columns">
        <section>
          <h3>About</h3>
          <p>
            Product-minded developer with five years of experience building accessible, scalable web
            applications for growing teams.
          </p>
          <h3>Experience</h3>
          <strong>Frontend Developer · Brightside Studio</strong>
          <p>2022 – Present</p>
        </section>
        <aside>
          <h3>Application</h3>
          <div>
            <span>Role</span>
            <strong>{application.jobTitle}</strong>
          </div>
          <div>
            <span>Applied</span>
            <strong>{application.appliedAt}</strong>
          </div>
          <div>
            <span>Status</span>
            <StatusBadge status={application.status} />
          </div>
        </aside>
      </div>
      {schedule ? (
        <InterviewForm
          application={application}
          done={() => {
            setSchedule(false);
            onClose();
          }}
        />
      ) : (
        <div className="modal-actions spread">
          <Button
            variant="danger"
            onClick={() => {
              updateApplication(application.id, "Rejected");
              onClose();
            }}
          >
            Reject
          </Button>
          <div>
            <Button variant="secondary" onClick={() => setSchedule(true)}>
              Schedule interview
            </Button>
            <Button
              onClick={() => {
                updateApplication(application.id, "Shortlisted");
                onClose();
              }}
            >
              Shortlist
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
function InterviewForm({ application, done }: { application: Application; done: () => void }) {
  const { scheduleInterview } = useApp();
  const [date, setDate] = useState("2025-06-18");
  const [time, setTime] = useState("10:00");
  const [type, setType] = useState("Video call");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await scheduleInterview({
        applicationId: application.id,
        candidateName: application.candidateName,
        jobTitle: application.jobTitle,
        date,
        time,
        type,
        link: "meet.example.com/interview",
      });
      done();
    } catch (error) {
      console.error("Interview scheduling failed:", error);
    }
  };
  return (
    <form className="inline-form" onSubmit={submit}>
      <h3>Schedule interview</h3>
      <div className="form-grid">
        <label>
          Date
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          Time
          <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
        <label>
          Interview type
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option>Video call</option>
            <option>Technical interview</option>
            <option>On-site</option>
          </select>
        </label>
        <label>
          Meeting link
          <input defaultValue="meet.example.com/interview" />
        </label>
        <label className="full">
          Notes
          <textarea rows={3} placeholder="Topics, interviewers, preparation notes…" />
        </label>
      </div>
      <div className="modal-actions">
        <Button type="submit">Send invitation</Button>
      </div>
    </form>
  );
}
function RecruiterInterviews() {
  const { interviews } = useApp();
  const [selected, setSelected] = useState<Application | null>(null);
  return (
    <>
      <div className="page-actions">
        <div>
          <h2>Interview schedule</h2>
          <p>Manage upcoming candidate conversations.</p>
        </div>
        <Button
          onClick={() =>
            setSelected({
              id: "APP-NEW",
              jobId: "j1",
              candidateId: "u4",
              candidateName: "Noah Williams",
              jobTitle: "Frontend Developer",
              company: "Northstar Labs",
              status: "Shortlisted",
              appliedAt: "May 24, 2025",
            })
          }
        >
          <Plus />
          Schedule interview
        </Button>
      </div>
      <InterviewsPage />
      {selected && (
        <Modal title="Schedule interview" onClose={() => setSelected(null)}>
          <InterviewForm application={selected} done={() => setSelected(null)} />
        </Modal>
      )}
    </>
  );
}

export function AnalyticsPage() {
  return (
    <>
      <div className="stats-grid">
        {[
          ["Applications", 148, Users, "blue"],
          ["Shortlist rate", "30.4%", UserCheck, "purple"],
          ["Interview conversion", "48.9%", TrendingUp, "teal"],
          ["Average time to hire", "24 days", Clock3, "amber"],
        ].map(([l, v, I, t]) => (
          <StatCard
            key={String(l)}
            label={String(l)}
            value={v}
            icon={I as React.ElementType}
            tone={String(t)}
          />
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel panel-wide">
          <div className="panel-head">
            <div>
              <h3>Applications over time</h3>
              <p>Candidate interest across all jobs</p>
            </div>
            <select>
              <option>Last 7 days</option>
              <option>Last 30 days</option>
            </select>
          </div>
          <BarChart />
        </section>
        <section className="panel">
          <div className="panel-head">
            <h3>Source quality</h3>
          </div>
          <div className="donut-wrap">
            <div className="donut">
              <strong>148</strong>
              <span>Applicants</span>
            </div>
            <ul>
              <li>
                <i className="blue" />
                TalentFlow <strong>62%</strong>
              </li>
              <li>
                <i className="teal" />
                Referrals <strong>24%</strong>
              </li>
              <li>
                <i className="purple" />
                Direct <strong>14%</strong>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </>
  );
}

export function AdminPage() {
  const location = useLocation();
  const section = location.pathname.split("/")[2] || "dashboard";
  if (section === "dashboard") return <AdminOverview />;
  if (["users", "candidates", "recruiters"].includes(section))
    return <AdminUsers filter={section} />;
  if (section === "companies") return <AdminCompanies />;
  if (section === "jobs" || section === "job-approvals")
    return <AdminJobs approvals={section === "job-approvals"} />;
  if (section === "applications") return <AdminApplications />;
  if (section === "analytics") return <AnalyticsPage />;
  if (section === "reports") return <AdminReports />;
  if (section === "activity-logs") return <ActivityLogs />;
  if (section === "categories") return <Categories />;
  if (section === "settings") return <SettingsPage />;
  return <EmptyState title={titleCase(section)} text="This admin area is ready." />;
}
function AdminOverview() {
  const { jobs, applications } = useApp();
  return (
    <>
      <div className="stats-grid">
        {[
          ["Total users", 12648, Users, "blue"],
          ["Candidates", 11204, UserRound, "purple"],
          ["Recruiters", 1444, ShieldCheck, "teal"],
          [
            "Active jobs",
            jobs.filter((j) => j.status === "active").length,
            BriefcaseBusiness,
            "amber",
          ],
        ].map(([l, v, I, t]) => (
          <StatCard
            key={String(l)}
            label={String(l)}
            value={v}
            change="+8.2% this month"
            icon={I as React.ElementType}
            tone={String(t)}
          />
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel panel-wide">
          <div className="panel-head">
            <div>
              <h3>User registrations</h3>
              <p>New accounts this week</p>
            </div>
            <select>
              <option>Last 7 days</option>
            </select>
          </div>
          <BarChart />
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Platform health</h3>
              <p>Current moderation queue</p>
            </div>
          </div>
          <div className="health-list">
            <div>
              <span>
                <FileText />
                Pending job approvals
              </span>
              <strong>{jobs.filter((j) => j.approval === "pending").length}</strong>
            </div>
            <div>
              <span>
                <ShieldCheck />
                Open reports
              </span>
              <strong>8</strong>
            </div>
            <div>
              <span>
                <Users />
                Applications today
              </span>
              <strong>{applications.length}</strong>
            </div>
          </div>
        </section>
        <section className="panel panel-full">
          <div className="panel-head">
            <div>
              <h3>Recent platform activity</h3>
              <p>Latest important events</p>
            </div>
            <Link to="/admin/activity-logs">View logs</Link>
          </div>
          <ActivityList />
        </section>
      </div>
    </>
  );
}
function AdminUsers({ filter }: { filter: string }) {
  const { users, updateUser } = useApp();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const list = users.filter(
    (u) =>
      (filter === "users" || u.role === filter.slice(0, -1)) &&
      (status === "All statuses" || u.status === status.toLowerCase()) &&
      `${u.name} ${u.email}`.toLowerCase().includes(query.toLowerCase()),
  );
  const exportCsv = () => {
    const blob = new Blob(
      [
        `Name,Email,Role,Status\n${list.map((u) => `${u.name},${u.email},${u.role},${u.status}`).join("\n")}`,
      ],
      { type: "text/csv" },
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "talentflow-users.csv";
    a.click();
  };
  return (
    <>
      <div className="page-actions">
        <div>
          <h2>{titleCase(filter)}</h2>
          <p>Review and manage platform access.</p>
        </div>
        <Button variant="secondary" onClick={exportCsv}>
          <Download />
          Export CSV
        </Button>
      </div>
      <section className="panel">
        <div className="table-toolbar">
          <label>
            <Search />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search users"
            />
          </label>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option>All statuses</option>
            <option>Active</option>
            <option>Suspended</option>
          </select>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="person-cell">
                      <span className="avatar">
                        {u.name
                          .split(" ")
                          .map((x) => x[0])
                          .join("")
                          .slice(0, 2)}
                      </span>
                      <div>
                        <strong>{u.name}</strong>
                        <small>{u.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <Badge>{u.role}</Badge>
                  </td>
                  <td>May {10 + Number(u.id.replace("u", ""))}, 2025</td>
                  <td>
                    <StatusBadge status={u.status} />
                  </td>
                  <td>
                    <Button
                      variant={u.status === "active" ? "danger" : "secondary"}
                      onClick={() =>
                        updateUser(u.id, { status: u.status === "active" ? "suspended" : "active" })
                      }
                    >
                      {u.status === "active" ? "Suspend" : "Activate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
function AdminCompanies() {
  const { toast } = useApp();
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h3>Registered companies</h3>
          <p>Verified hiring organizations.</p>
        </div>
        <Button
          variant="secondary"
          onClick={() =>
            downloadCsv("talentflow-companies.csv", [
              ["Company", "Industry", "Location", "Size"],
              ...companies.map((company) => [
                company.name,
                company.industry,
                company.location,
                company.size,
              ]),
            ])
          }
        >
          <Download />
          Export
        </Button>
      </div>
      <div className="company-admin-grid">
        {companies.map((c) => (
          <div key={c.id}>
            <div className="company-logo">{c.logo}</div>
            <div>
              <strong>{c.name}</strong>
              <span>
                {c.industry} · {c.size}
              </span>
            </div>
            <StatusBadge status="active" />
            <button onClick={() => toast(`${c.name} company actions opened.`)}>
              <MoreHorizontal />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
function AdminJobs({ approvals }: { approvals: boolean }) {
  const { jobs, approveJob, deleteJob } = useApp();
  const [confirm, setConfirm] = useState<string | null>(null);
  const list = approvals ? jobs.filter((j) => j.approval === "pending") : jobs;
  return (
    <>
      <div className="page-actions">
        <div>
          <h2>{approvals ? "Job approval queue" : "All job postings"}</h2>
          <p>Review quality and keep opportunities trustworthy.</p>
        </div>
        <Button
          variant="secondary"
          onClick={() =>
            downloadCsv("talentflow-jobs.csv", [
              ["Job", "Company", "Location", "Status"],
              ...list.map((job) => [job.title, job.company, job.location, job.approval]),
            ])
          }
        >
          <Download />
          Export CSV
        </Button>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Job</th>
                <th>Company</th>
                <th>Posted</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((j) => (
                <tr key={j.id}>
                  <td>
                    <strong>{j.title}</strong>
                    <small>{j.location}</small>
                  </td>
                  <td>{j.company}</td>
                  <td>{j.posted}</td>
                  <td>
                    <StatusBadge status={j.approval} />
                  </td>
                  <td>
                    <div className="table-actions">
                      {j.approval === "pending" && (
                        <>
                          <Button onClick={() => approveJob(j.id, true)}>Approve</Button>
                          <Button variant="danger" onClick={() => approveJob(j.id, false)}>
                            Reject
                          </Button>
                        </>
                      )}
                      <button className="icon-button danger" onClick={() => setConfirm(j.id)}>
                        <Trash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {confirm && (
        <ConfirmDialog
          title="Delete job?"
          text="This listing will be permanently removed from the platform."
          onClose={() => setConfirm(null)}
          onConfirm={() => deleteJob(confirm)}
        />
      )}
    </>
  );
}
function AdminApplications() {
  const { applications } = useApp();
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h3>Platform applications</h3>
          <p>Monitor application activity across the marketplace.</p>
        </div>
        <Button
          variant="secondary"
          onClick={() =>
            downloadCsv("talentflow-applications.csv", [
              ["Candidate", "Role", "Company", "Status"],
              ...applications.map((item) => [
                item.candidateName,
                item.jobTitle,
                item.company,
                item.status,
              ]),
            ])
          }
        >
          <Download />
          Export
        </Button>
      </div>
      <ApplicantTable applications={applications} />
    </section>
  );
}
function AdminReports() {
  const { toast } = useApp();
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h3>Open reports</h3>
          <p>User-submitted safety and quality reports.</p>
        </div>
      </div>
      {[
        ["Misleading job description", "Frontend Developer · Cloudline", "High"],
        ["Suspected spam account", "Recruiter profile · Nova Group", "Medium"],
        ["Incorrect salary information", "Product Manager · Arc Finance", "Low"],
      ].map(([t, d, p]) => (
        <div className="report-row" key={t}>
          <span>
            <ShieldCheck />
          </span>
          <div>
            <strong>{t}</strong>
            <p>{d}</p>
          </div>
          <Badge tone={p === "High" ? "danger" : p === "Medium" ? "warning" : "neutral"}>{p}</Badge>
          <Button variant="secondary" onClick={() => toast(`Review opened: ${t}`)}>
            Review
          </Button>
        </div>
      ))}
    </section>
  );
}
function ActivityList() {
  return (
    <div className="activity-list">
      {[
        ["Job approved", "Senior Product Designer at Luma Studio was published.", "2 min ago"],
        ["Account activated", "Recruiter Daniel Kim completed verification.", "18 min ago"],
        ["Report resolved", "A misleading salary report was closed.", "1 hour ago"],
        ["New company", "Harbor AI created a company profile.", "3 hours ago"],
      ].map(([t, d, time]) => (
        <div key={t}>
          <span>
            <Activity />
          </span>
          <div>
            <strong>{t}</strong>
            <p>{d}</p>
          </div>
          <small>{time}</small>
        </div>
      ))}
    </div>
  );
}
function ActivityLogs() {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h3>Platform activity logs</h3>
          <p>Audit trail for administrative and moderation actions.</p>
        </div>
        <Button
          variant="secondary"
          onClick={() =>
            downloadCsv("talentflow-activity.csv", [
              ["Event", "Details", "Time"],
              ["Job approved", "Senior Product Designer was published", "2 min ago"],
              ["Account activated", "Recruiter verification completed", "18 min ago"],
            ])
          }
        >
          <Download />
          Export
        </Button>
      </div>
      <ActivityList />
      <ActivityList />
    </section>
  );
}
function Categories() {
  const { toast } = useApp();
  const [items, setItems] = useState([
    "Engineering",
    "Design",
    "Product",
    "Data & analytics",
    "Marketing",
    "Operations",
  ]);
  return (
    <div className="dashboard-grid">
      <section className="panel">
        <div className="panel-head">
          <h3>Job categories</h3>
          <Button onClick={() => setItems((x) => [...x, `New category ${x.length + 1}`])}>
            <Plus />
            Add
          </Button>
        </div>
        {items.map((x) => (
          <div className="manage-item" key={x}>
            <strong>{x}</strong>
            <span>{18 + items.indexOf(x) * 12} jobs</span>
            <button onClick={() => setItems((all) => all.filter((i) => i !== x))}>
              <Trash2 />
            </button>
          </div>
        ))}
      </section>
      <section className="panel">
        <div className="panel-head">
          <h3>Popular skills</h3>
          <Button onClick={() => toast("Skill creation form opened.")}>
            <Plus />
            Add
          </Button>
        </div>
        <div className="skill-cloud">
          {[
            "React",
            "TypeScript",
            "Figma",
            "Python",
            "SQL",
            "AWS",
            "Product strategy",
            "Analytics",
            "Node.js",
            "Research",
          ].map((x) => (
            <Badge key={x}>{x}</Badge>
          ))}
        </div>
      </section>
    </div>
  );
}




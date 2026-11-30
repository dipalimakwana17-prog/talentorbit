import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronRight,
  Clock3,
  Filter,
  Globe2,
  HeartHandshake,
  Lightbulb,
  Mail,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UploadCloud,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { Badge, Button, EmptyState, JobCard, Modal, Pagination } from "../components/ui";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";
import { blogPosts, companies } from "../mock/data";
import type { Job } from "../types";

const heroImage =
  "https://images.unsplash.com/photo-1690378820474-b468b8ee64d3?auto=format&fit=crop&w=1200&q=85";

function SearchBox({ initial = "", location = "" }: { initial?: string; location?: string }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState(initial);
  const [place, setPlace] = useState(location);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/jobs?q=${encodeURIComponent(query)}&location=${encodeURIComponent(place)}`);
  };
  return (
    <form className="hero-search" onSubmit={submit}>
      <label>
        <Search size={20} />
        <span>Job title or keyword</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Product designer"
        />
      </label>
      <label>
        <MapPin size={20} />
        <span>Location</span>
        <input
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          placeholder="City or remote"
        />
      </label>
      <Button type="submit">
        Search jobs <ArrowRight size={18} />
      </Button>
    </form>
  );
}

export function HomePage() {
  const { jobs } = useApp();
  const navigate = useNavigate();
  const categories = [
    ["Engineering", "3,248 jobs", BriefcaseBusiness],
    ["Design & creative", "1,826 jobs", Lightbulb],
    ["Data & analytics", "2,104 jobs", BarChart3],
    ["Marketing", "1,492 jobs", TrendingUp],
    ["Product", "986 jobs", Sparkles],
    ["Operations", "1,213 jobs", Globe2],
  ];
  return (
    <>
      <section className="hero">
        <div className="hero-orb orb-one" />
        <div className="hero-orb orb-two" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <Badge tone="blue">
              <Sparkles size={14} /> 12,000+ new opportunities this week
            </Badge>
            <h1>
              Find your dream job.
              <br />
              <em>Build your future.</em>
            </h1>
            <p>
              Connect with exceptional companies, discover roles that fit your ambition, and take
              the next step with confidence.
            </p>
            <SearchBox />
            <div className="popular-searches">
              <span>Popular:</span>
              {["Product designer", "Frontend", "Remote", "Data analyst"].map((x) => (
                <button onClick={() => navigate(`/jobs?q=${x}`)} key={x}>
                  {x}
                </button>
              ))}
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-image">
              <img
                src={heroImage}
                alt="Professionals collaborating around a table in a bright office"
              />
              <div className="image-gradient" />
            </div>
            <div className="floating-card card-applicants">
              <span className="avatar-stack">
                <i>JT</i>
                <i>AR</i>
                <i>MS</i>
              </span>
              <div>
                <strong>2,418</strong>
                <small>people hired this month</small>
              </div>
            </div>
            <div className="floating-card card-match">
              <span>
                <Check size={17} />
              </span>
              <div>
                <strong>Great match</strong>
                <small>92% profile fit</small>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="trust-row">
        <div className="container">
          <span>Trusted by teams at</span>
          {companies.slice(0, 6).map((c) => (
            <strong key={c.id}>
              <i>{c.logo}</i>
              {c.name}
            </strong>
          ))}
        </div>
      </section>
      <section className="section container">
        <div className="section-title">
          <div>
            <span className="eyebrow">Explore opportunities</span>
            <h2>Find work in your field</h2>
          </div>
          <Link to="/jobs">
            Browse all jobs <ArrowRight size={17} />
          </Link>
        </div>
        <div className="category-grid">
          {categories.map(([name, count, Icon]) => (
            <button
              onClick={() => navigate(`/jobs?category=${name}`)}
              className="category-card"
              key={String(name)}
            >
              <span>
                <Icon size={22} />
              </span>
              <div>
                <strong>{String(name)}</strong>
                <small>{String(count)}</small>
              </div>
              <ChevronRight />
            </button>
          ))}
        </div>
      </section>
      <section className="section section-tint">
        <div className="container">
          <div className="section-title">
            <div>
              <span className="eyebrow">Handpicked for you</span>
              <h2>Featured opportunities</h2>
            </div>
            <Link to="/jobs">
              See all jobs <ArrowRight size={17} />
            </Link>
          </div>
          <div className="job-grid">
            {jobs
              .filter((j) => j.featured)
              .slice(0, 6)
              .map((job) => (
                <JobCard job={job} key={job.id} />
              ))}
          </div>
        </div>
      </section>
      <section className="section container how-grid">
        <div>
          <span className="eyebrow">Simple by design</span>
          <h2>
            Your next chapter,
            <br />
            in three steps
          </h2>
          <p>
            We take the noise out of job searching, so you can focus on finding a place where you'll
            thrive.
          </p>
        </div>
        <div className="steps">
          {[
            [
              "01",
              "Create your profile",
              "Showcase your experience, skills and the work you’re proud of.",
            ],
            [
              "02",
              "Discover your match",
              "Get thoughtful recommendations that improve as you search.",
            ],
            [
              "03",
              "Apply with confidence",
              "Track every application and conversation in one calm workspace.",
            ],
          ].map((s) => (
            <div className="step" key={s[0]}>
              <span>{s[0]}</span>
              <div>
                <h3>{s[1]}</h3>
                <p>{s[2]}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="stats-band">
        <div className="container">
          {[
            ["42k+", "Curated jobs"],
            ["8.5k", "Hiring companies"],
            ["94%", "Candidate satisfaction"],
            ["28 days", "Average time to hire"],
          ].map(([n, l]) => (
            <div key={l}>
              <strong>{n}</strong>
              <span>{l}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="section container testimonial">
        <div className="quote-mark">“</div>
        <blockquote>
          TalentFlow helped me see beyond the job title. I found a team whose values matched
          mine—and a role where I’m doing the best work of my career.
        </blockquote>
        <div className="quote-person">
          <span>MT</span>
          <div>
            <strong>Maya Thompson</strong>
            <small>Frontend Developer at Northstar Labs</small>
          </div>
          <div className="stars">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={15} fill="currentColor" />
            ))}
          </div>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container">
          <div className="section-title">
            <div>
              <span className="eyebrow">Career resources</span>
              <h2>Guidance for every next step</h2>
            </div>
            <Link to="/blog">
              View all resources <ArrowRight size={17} />
            </Link>
          </div>
          <div className="blog-grid">
            {blogPosts.map((post) => (
              <Link to={`/blog/${post.id}`} className="blog-card" key={post.id}>
                <span>{post.tag}</span>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <small>
                  {post.read} <ArrowRight size={14} />
                </small>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <Newsletter />
    </>
  );
}

function Newsletter() {
  const { toast } = useApp();
  const [email, setEmail] = useState("");
  return (
    <section className="newsletter">
      <div className="container">
        <div>
          <span className="eyebrow">Stay in the loop</span>
          <h2>
            Good opportunities,
            <br />
            delivered thoughtfully.
          </h2>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!email.includes("@")) return toast("Enter a valid email address.", "error");
            toast("You’re on the list. Welcome!");
            setEmail("");
          }}
        >
          <label>
            <Mail size={19} />
            <input
              aria-label="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <Button type="submit">Subscribe</Button>
          <small>Weekly roles and advice. No noise, unsubscribe anytime.</small>
        </form>
      </div>
    </section>
  );
}

export function JobsPage() {
  const { jobs } = useApp();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const [location, setLocation] = useState(params.get("location") || "");
  const [type, setType] = useState("All");
  const [workplace, setWorkplace] = useState("All");
  const [experience, setExperience] = useState("All");
  const [category, setCategory] = useState(params.get("category") || "All");
  const [salary, setSalary] = useState(60);
  const [sort, setSort] = useState("relevance");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  useEffect(() => {
    setQuery(params.get("q") || "");
    setLocation(params.get("location") || "");
    setPage(1);
  }, [params]);
  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    const result = jobs.filter(
      (j) =>
        j.status === "active" &&
        j.approval === "approved" &&
        (!q || `${j.title} ${j.company} ${j.skills.join(" ")}`.toLowerCase().includes(q)) &&
        (!location || j.location.toLowerCase().includes(location.toLowerCase())) &&
        (type === "All" || j.type === type) &&
        (workplace === "All" || j.workplace === workplace) &&
        (experience === "All" || j.experience === experience) &&
        (category === "All" || j.category === category) &&
        j.salaryMin >= salary,
    );
    return [...result].sort((a, b) =>
      sort === "salary"
        ? b.salaryMin - a.salaryMin
        : sort === "latest"
          ? Number(a.id.slice(1)) - Number(b.id.slice(1))
          : Number(b.featured) - Number(a.featured),
    );
  }, [jobs, query, location, type, workplace, experience, category, salary, sort]);
  const clear = () => {
    setQuery("");
    setLocation("");
    setType("All");
    setWorkplace("All");
    setExperience("All");
    setCategory("All");
    setSalary(60);
  };
  const FilterPanel = () => (
    <aside className={`filters ${filtersOpen ? "open" : ""}`}>
      <div className="filter-mobile-head">
        <strong>Filters</strong>
        <button onClick={() => setFiltersOpen(false)}>
          <X />
        </button>
      </div>
      <div className="filter-head">
        <strong>Filter jobs</strong>
        <button onClick={clear}>Clear all</button>
      </div>
      {[
        ["Work style", ["All", "Remote", "Hybrid", "On-site"], workplace, setWorkplace],
        ["Employment type", ["All", "Full-time", "Contract"], type, setType],
        ["Experience", ["All", "Entry level", "Mid level", "Senior"], experience, setExperience],
        [
          "Category",
          ["All", "Engineering", "Design", "Product", "Data", "Marketing", "Operations"],
          category,
          setCategory,
        ],
      ].map(([label, options, value, setter]) => (
        <fieldset key={String(label)}>
          <legend>{String(label)}</legend>
          {(options as string[]).map((o) => (
            <label key={o}>
              <input
                type="radio"
                checked={value === o}
                onChange={() => {
                  (setter as (v: string) => void)(o);
                  setPage(1);
                }}
              />
              <span>{o}</span>
            </label>
          ))}
        </fieldset>
      ))}
      <fieldset>
        <legend>Salary range</legend>
        <input
          type="range"
          min="60"
          max="200"
          value={salary}
          onChange={(event) => {
            setSalary(Number(event.target.value));
            setPage(1);
          }}
        />
        <div className="range-label">
          <span>${salary}k minimum</span>
          <span>$200k+</span>
        </div>
      </fieldset>
    </aside>
  );
  return (
    <>
      <section className="page-hero jobs-hero">
        <div className="container">
          <span className="eyebrow">Discover your next move</span>
          <h1>Find a job that fits your life.</h1>
          <SearchBox initial={query} location={location} />
        </div>
      </section>
      <div className="container jobs-layout">
        <FilterPanel />
        <div className="jobs-results">
          <div className="results-toolbar">
            <div>
              <h2>{filtered.length} opportunities</h2>
              <p>Thoughtful roles from teams we trust.</p>
            </div>
            <div>
              <Button
                variant="secondary"
                className="filter-toggle"
                onClick={() => setFiltersOpen(true)}
              >
                <Filter size={17} /> Filters
              </Button>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="relevance">Most relevant</option>
                <option value="latest">Latest</option>
                <option value="salary">Highest salary</option>
              </select>
            </div>
          </div>
          {(query ||
            location ||
            type !== "All" ||
            workplace !== "All" ||
            experience !== "All" ||
            category !== "All" ||
            salary > 60) && (
            <div className="active-filters">
              {[query, location, type, workplace, experience, category]
                .filter((x) => x && x !== "All")
                .map((x) => (
                  <span key={x}>{x}</span>
                ))}
              {salary > 60 && <span>${salary}k+ salary</span>}
              <button onClick={clear}>Clear all</button>
            </div>
          )}
          <div className="job-list">
            {filtered.slice((page - 1) * 6, page * 6).map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
          {filtered.length === 0 ? (
            <EmptyState
              title="No exact matches yet"
              text="Try removing a filter or broadening your search."
              action={<Button onClick={clear}>Clear filters</Button>}
            />
          ) : (
            <Pagination
              page={page}
              pages={Math.max(1, Math.ceil(filtered.length / 6))}
              setPage={setPage}
            />
          )}
        </div>
      </div>
    </>
  );
}

export function JobDetailsPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { jobs, applications, user } = useApp();
  const navigate = useNavigate();
  const job = jobs.find((j) => j.id === id);
  const [applyOpen, setApplyOpen] = useState(params.get("apply") === "true");
  if (!job) return <NotFoundPage />;
  const applied = user
    ? applications.some(
        (a) => a.jobId === job.id && a.candidateId === user.id && a.status !== "Withdrawn",
      )
    : false;
  return (
    <div className="detail-page">
      <section className="detail-banner">
        <div className="container">
          <button className="back-link" onClick={() => navigate(-1)}>
            ← Back to jobs
          </button>
          <div className="job-detail-head">
            <div className="company-logo large">{job.logo}</div>
            <div>
              <p>{job.company}</p>
              <h1>{job.title}</h1>
              <div className="job-meta">
                <span>
                  <MapPin size={16} />
                  {job.location}
                </span>
                <span>
                  <Clock3 size={16} />
                  {job.posted}
                </span>
              </div>
            </div>
            <div>
              <Button variant="secondary" onClick={() => navigate(`/companies/${job.companyId}`)}>
                View company
              </Button>
              <Button
                disabled={applied}
                onClick={() =>
                  user?.role === "candidate" ? setApplyOpen(true) : navigate("/login")
                }
              >
                {applied ? "Already applied" : "Apply now"}
              </Button>
            </div>
          </div>
        </div>
      </section>
      <div className="container detail-grid">
        <article className="detail-content">
          <section>
            <h2>About the role</h2>
            <p>{job.description}</p>
          </section>
          <section>
            <h2>What you’ll do</h2>
            <ul>
              {job.responsibilities.map((x) => (
                <li key={x}>
                  <Check size={18} />
                  {x}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>What you’ll bring</h2>
            <ul>
              {job.requirements.map((x) => (
                <li key={x}>
                  <Check size={18} />
                  {x}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Skills</h2>
            <div className="badge-row">
              {job.skills.map((s) => (
                <Badge key={s}>{s}</Badge>
              ))}
            </div>
          </section>
          <section className="inclusive-note">
            <HeartHandshake />
            <div>
              <h3>We welcome the whole you</h3>
              <p>
                {job.company} is an equal opportunity employer committed to building an inclusive
                team.
              </p>
            </div>
          </section>
        </article>
        <aside className="job-summary">
          <h3>Role overview</h3>
          {[
            ["Salary", job.salary],
            ["Work style", job.workplace],
            ["Employment", job.type],
            ["Experience", job.experience],
            ["Education", job.education],
          ].map(([l, v]) => (
            <div key={l}>
              <span>{l}</span>
              <strong>{v}</strong>
            </div>
          ))}
          <Button
            disabled={applied}
            onClick={() => (user?.role === "candidate" ? setApplyOpen(true) : navigate("/login"))}
          >
            {applied ? "Application submitted" : "Apply for this role"}
          </Button>
          <small>{job.applicants} candidates have applied</small>
        </aside>
      </div>
      {applyOpen && <ApplicationModal job={job} onClose={() => setApplyOpen(false)} />}
    </div>
  );
}

function ApplicationModal({ job, onClose }: { job: Job; onClose: () => void }) {
  const { user, apply } = useApp();
  const [step, setStep] = useState(1);
  const [cover, setCover] = useState("");
  const [resume, setResume] = useState("");
const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const next = () => {
    if (step === 2 && !resume) return;
    if (step === 4 && !answer) return;
    setStep((s) => Math.min(6, s + 1));
  };
  const submit = async () => {
  if (!resumeFile || !user) {
    setSuccess("Please select your PDF resume first.");
    return;
  }

  setLoading(true);

  try {
    const filePath = `${user.id}/${Date.now()}-${resumeFile.name}`;

    const { data: uploaded, error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(filePath, resumeFile, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const app = await apply(job, cover, uploaded.path);
    setSuccess(app.id);
  } catch (e) {
    setSuccess(e instanceof Error ? e.message : "Unable to apply");
  } finally {
    setLoading(false);
  }
};  if (success)
    return (
      <Modal title="Application complete" onClose={onClose}>
        <div className="success-state">
          <span>
            <Check />
          </span>
          <h3>You’re on your way.</h3>
          <p>
            {success.startsWith("APP-")
              ? `Your application ID is ${success}. We’ll keep you updated as ${job.company} reviews it.`
              : success}
          </p>
          <Button onClick={onClose}>Done</Button>
        </div>
      </Modal>
    );
  const labels = ["Personal info", "Resume", "Cover letter", "Questions", "Review", "Submit"];
  return (
    <Modal title={`Apply to ${job.company}`} onClose={onClose} wide>
      <div className="application-progress">
        {labels.map((l, i) => (
          <div className={i + 1 <= step ? "active" : ""} key={l}>
            <i>{i + 1 < step ? <Check size={13} /> : i + 1}</i>
            <span>{l}</span>
          </div>
        ))}
      </div>
      <div className="application-step">
        {step === 1 && (
          <>
            <h3>Let’s start with the essentials</h3>
            <div className="form-grid">
              <label>
                Full name
                <input value={user?.name || ""} readOnly />
              </label>
              <label>
                Email
                <input value={user?.email || ""} readOnly />
              </label>
              <label>
                Phone
                <input defaultValue="+1 (415) 555-0142" />
              </label>
              <label>
                Location
                <input defaultValue={user?.location || ""} />
              </label>
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <h3>Choose your resume</h3>
            <label className="upload-box">
              <UploadCloud />
              <strong>{resume || "Upload a PDF resume"}</strong>
              <span>PDF or DOCX, up to 5MB</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (file.type !== "application/pdf") {
    alert("Please select a PDF file.");
    e.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("File size must be under 5 MB.");
    e.target.value = "";
    return;
  }

  setResumeFile(file);
  setResume(file.name);
}}              />
            </label>
          </>
        )}
        {step === 3 && (
          <>
            <h3>Tell them why you’re interested</h3>
            <label>
              Cover letter
              <textarea
                rows={8}
                value={cover}
                onChange={(e) => setCover(e.target.value)}
                placeholder="Share what excites you about this role…"
              />
            </label>
          </>
        )}
        {step === 4 && (
          <>
            <h3>One quick question</h3>
            <label>
              Why are you a strong fit for this position?
              <textarea
                rows={6}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Describe the experience you’d bring…"
              />
            </label>
          </>
        )}
        {step === 5 && (
          <>
            <h3>Review your application</h3>
            <div className="review-card">
              <div>
                <span>Candidate</span>
                <strong>{user?.name}</strong>
              </div>
              <div>
                <span>Role</span>
                <strong>{job.title}</strong>
              </div>
              <div>
                <span>Resume</span>
                <strong>{resume}</strong>
              </div>
              <div>
                <span>Cover letter</span>
                <strong>{cover ? "Included" : "Not included"}</strong>
              </div>
            </div>
          </>
        )}
        {step === 6 && (
          <div className="submit-ready">
            <ShieldCheck />
            <h3>Ready to submit?</h3>
            <p>
              By submitting, you confirm your information is accurate and may be shared with{" "}
              {job.company}.
            </p>
          </div>
        )}
      </div>
      <div className="modal-actions">
        <Button
          variant="secondary"
          disabled={step === 1 || loading}
          onClick={() => setStep(step - 1)}
        >
          Back
        </Button>
        {step < 6 ? (
          <Button disabled={(step === 2 && !resume) || (step === 4 && !answer)} onClick={next}>
            Continue
          </Button>
        ) : (
          <Button disabled={loading} onClick={submit}>
            {loading ? "Submitting…" : "Submit application"}
          </Button>
        )}
      </div>
    </Modal>
  );
}

export function CompaniesPage() {
  const [query, setQuery] = useState("");
  const results = companies.filter((c) =>
    `${c.name} ${c.industry}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <section className="page-hero">
        <div className="container centered">
          <span className="eyebrow">Find your people</span>
          <h1>
            Discover teams doing
            <br />
            work that matters.
          </h1>
          <label className="simple-search">
            <Search />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search companies or industries"
            />
          </label>
        </div>
      </section>
      <section className="section container">
        <div className="company-grid">
          {results.map((c) => (
            <Link to={`/companies/${c.id}`} className="company-card" key={c.id}>
              <div className="company-logo large">{c.logo}</div>
              <div>
                <h3>{c.name}</h3>
                <span>{c.industry}</span>
              </div>
              <p>{c.description}</p>
              <div>
                <span>
                  <MapPin size={15} />
                  {c.location}
                </span>
                <strong>{c.openJobs} open roles</strong>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export function CompanyPage() {
  const { id } = useParams();
  const { jobs } = useApp();
  const company = companies.find((c) => c.id === id);
  if (!company) return <NotFoundPage />;
  return (
    <>
      <section className="company-banner">
        <div className="container">
          <div className="company-logo xl">{company.logo}</div>
          <div>
            <span>{company.industry}</span>
            <h1>{company.name}</h1>
            <p>
              <MapPin size={16} />
              {company.location} · {company.size} employees
            </p>
          </div>
          <Button
            onClick={() =>
              document.getElementById("open-roles")?.scrollIntoView({ behavior: "smooth" })
            }
          >
            View open roles
          </Button>
        </div>
      </section>
      <div className="container company-profile">
        <article>
          <h2>About {company.name}</h2>
          <p>
            {company.description} We believe the best work happens when talented people have
            context, trust and room to grow. Our team pairs ambitious goals with a humane, flexible
            culture.
          </p>
          <div className="values-grid">
            {[
              ["Purpose first", Lightbulb],
              ["Grow together", Users],
              ["Act with care", HeartHandshake],
            ].map(([v, I]) => (
              <div key={String(v)}>
                <I />
                <strong>{String(v)}</strong>
                <p>We make thoughtful decisions and support one another.</p>
              </div>
            ))}
          </div>
        </article>
        <aside>
          <h3>Company details</h3>
          <div>
            <span>Industry</span>
            <strong>{company.industry}</strong>
          </div>
          <div>
            <span>Company size</span>
            <strong>{company.size}</strong>
          </div>
          <div>
            <span>Headquarters</span>
            <strong>{company.location}</strong>
          </div>
        </aside>
      </div>
      <section id="open-roles" className="section section-tint">
        <div className="container">
          <div className="section-title">
            <h2>Open roles at {company.name}</h2>
          </div>
          <div className="job-grid">
            {jobs
              .filter((j) => j.companyId === company.id)
              .map((j) => (
                <JobCard job={j} key={j.id} />
              ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function BlogPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container centered">
          <span className="eyebrow">TalentFlow journal</span>
          <h1>
            Ideas for a more
            <br />
            meaningful career.
          </h1>
          <p>
            Practical advice for finding work, growing your craft and building a career on your
            terms.
          </p>
        </div>
      </section>
      <section className="section container">
        <div className="blog-grid">
          {[...blogPosts, ...blogPosts].map((p, i) => (
            <Link className="blog-card large" to={`/blog/${p.id}`} key={i}>
              <span>{p.tag}</span>
              <h2>{p.title}</h2>
              <p>{p.excerpt}</p>
              <small>
                {p.read} <ArrowRight size={14} />
              </small>
            </Link>
          ))}
        </div>
      </section>
      <Newsletter />
    </>
  );
}
export function BlogDetailPage() {
  const { id } = useParams();
  const p = blogPosts.find((x) => x.id === id) || blogPosts[0];
  return (
    <article className="article-page container">
      <span className="eyebrow">{p.tag}</span>
      <h1>{p.title}</h1>
      <p className="article-lead">{p.excerpt}</p>
      <div className="article-meta">TalentFlow Editorial · {p.read}</div>
      <div className="article-body">
        <p>
          A great career move starts with clarity—not more applications. Before you update your
          résumé or open another job board, take time to define what meaningful progress looks like
          for you.
        </p>
        <h2>Lead with what makes you valuable</h2>
        <p>
          The strongest candidates connect their work to outcomes. Replace long lists of
          responsibilities with concise stories about problems you solved, people you helped and the
          measurable difference your contribution made.
        </p>
        <blockquote>
          Clarity is a competitive advantage. Make it easy for the right team to understand where
          you can make an impact.
        </blockquote>
        <h2>Build relationships, not a pipeline</h2>
        <p>
          Thoughtful outreach beats volume. Research the team, ask useful questions and bring
          genuine curiosity to every conversation. The goal is not just to get hired—it’s to find
          mutual fit.
        </p>
        <h2>Keep a sustainable pace</h2>
        <p>
          A focused search leaves room for rest and reflection. Set a weekly rhythm, track what you
          learn and celebrate the small signs of momentum along the way.
        </p>
      </div>
    </article>
  );
}

export function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container centered">
          <span className="eyebrow">About TalentFlow</span>
          <h1>
            Better work starts with
            <br />a better connection.
          </h1>
          <p>
            We’re building a calmer, more human way for talented people and thoughtful companies to
            find one another.
          </p>
        </div>
      </section>
      <section className="section container about-grid">
        <div>
          <h2>We believe careers are personal.</h2>
        </div>
        <div>
          <p>
            Job searching has become noisy, transactional and exhausting. TalentFlow exists to
            change that. We combine intentional product design with quality opportunities so every
            interaction feels useful.
          </p>
          <p>
            Our team brings together recruiters, designers and engineers who believe hiring can be
            both efficient and deeply human.
          </p>
        </div>
      </section>
      <section className="stats-band">
        <div className="container">
          {[
            ["2019", "Founded"],
            ["28", "Team members"],
            ["14", "Countries"],
            ["1 mission", "Meaningful work"],
          ].map(([n, l]) => (
            <div key={l}>
              <strong>{n}</strong>
              <span>{l}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
export function ContactPage() {
  const { toast } = useApp();
  return (
    <div className="section container contact-grid">
      <div>
        <span className="eyebrow">Get in touch</span>
        <h1>How can we help?</h1>
        <p>
          Questions about your account, hiring on TalentFlow, or just want to say hello? Our team
          typically replies within one business day.
        </p>
        <div className="contact-points">
          <p>
            <Mail />
            hello@talentflow.example
          </p>
          <p>
            <MapPin />
            85 Mercer Street, New York, NY
          </p>
        </div>
      </div>
      <form
        className="form-card"
        onSubmit={(e) => {
          e.preventDefault();
          toast("Thanks — your message has been sent.");
          (e.target as HTMLFormElement).reset();
        }}
      >
        <label>
          Name
          <input required />
        </label>
        <label>
          Work email
          <input required type="email" />
        </label>
        <label>
          Topic
          <select>
            <option>General question</option>
            <option>Candidate support</option>
            <option>Employer support</option>
          </select>
        </label>
        <label>
          Message
          <textarea required rows={6} />
        </label>
        <Button type="submit">Send message</Button>
      </form>
    </div>
  );
}
export function LegalPage({ type }: { type: "privacy" | "terms" }) {
  return (
    <article className="article-page container">
      <span className="eyebrow">Legal</span>
      <h1>{type === "privacy" ? "Privacy policy" : "Terms and conditions"}</h1>
      <p className="article-lead">Last updated May 24, 2025</p>
      <div className="article-body">
        <h2>Our commitment</h2>
        <p>
          TalentFlow is designed to help people find opportunities and help organizations hire great
          teams. We collect only the information needed to provide and improve those services.
        </p>
        <h2>Information and use</h2>
        <p>
          Account details, profile information and activity are used to personalize your experience,
          facilitate applications and keep the platform secure. This prototype stores demo data
          locally in your browser.
        </p>
        <h2>Your choices</h2>
        <p>
          You may update your profile and preferences at any time. Contact our support team with any
          questions about these terms or your data.
        </p>
      </div>
    </article>
  );
}
export function NotFoundPage() {
  return (
    <div className="not-found">
      <span>404</span>
      <h1>This role seems to have moved on.</h1>
      <p>The page you’re looking for doesn’t exist or is no longer available.</p>
      <Link className="button button-primary" to="/">
        Back to home
      </Link>
    </div>
  );
}

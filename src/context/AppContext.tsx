import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabase";
import {
  applications as seedApplications,
  interviews as seedInterviews,
  jobs as seedJobs,
  messages as seedMessages,
  notifications as seedNotifications,
  users as seedUsers,
} from "../mock/data";
import type {
  Application,
  ApplicationStatus,
  Interview,
  Job,
  Message,
  Notification,
  Role,
  User,
} from "../types";

type Toast = { id: number; message: string; tone?: "success" | "error" };
type Store = {
  user: User | null;
  authLoading: boolean;
  jobs: Job[];
  users: User[];
  applications: Application[];
  notifications: Notification[];
  interviews: Interview[];
  messages: Message[];
  savedJobs: string[];
  toasts: Toast[];
  login: (email: string, password: string) => 
  Promise<User>; 
  logout: () => Promise<void>;
  register: (name: string, email: string,
  password: string, role: Role) =>
  Promise<User>;

  toggleSaved: (jobId: string) => void;
  apply: (job: Job, coverLetter: string, resumeUrl?: string) => Promise<Application>;
  withdraw: (id: string) => void;
  updateApplication: (id: string, status: ApplicationStatus) => Promise<void>;
  addJob: (job: Partial<Job>) => Promise<Job>;
  updateJob: (id: string, patch: Partial<Job>) => void;
  deleteJob: (id: string) => void;
  updateUser: (id: string, patch: Partial<User>) => void;
  updateProfile: (patch: Partial<User>) => void;
  approveJob: (id: string, approved: boolean) => void;
  markNotification: (id?: string) => void;
  deleteNotification: (id: string) => void;
  scheduleInterview: (data: Omit<Interview, "id">) => Promise<void>;
  sendMessage: (conversationId: string, text: string) => void;
  toast: (message: string, tone?: Toast["tone"]) => void;
};

const AppContext = createContext<Store | null>(null);
const read = <T,>(key: string, fallback: T): T => {
  try {
    return JSON.parse(localStorage.getItem(key) || "") as T;
  } catch {
    return fallback;
  }
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      try {
       const { data, error } = await supabase.auth.getSession();

        if (error) console.error("Session error:", error.message);
        if (!mounted) return;

        const authUser = data.session?.user;

        if (authUser) {
          setUser({
            id: authUser.id,
            name: authUser.user_metadata?.name || authUser.email?.split("@")[0] || "User",
            email: authUser.email || "",
            role: authUser.user_metadata?.role || "candidate",
            status: "active",
          });
        } else {
          setUser(null);
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };

    restoreSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return;

        const authUser = session?.user;

        if (authUser) {
          setUser({
            id: authUser.id,
            name: authUser.user_metadata?.name || authUser.email?.split("@")[0] || "User",
            email: authUser.email || "",
            role: authUser.user_metadata?.role || "candidate",
            status: "active",
          });
        } else {
          setUser(null);
        }

        setAuthLoading(false);
      },
    );

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);
const [jobs, setJobs] = useState<Job[]>(() => read("talentflow-jobs", seedJobs));
  const [applications, setApplications] = useState<Application[]>(() =>
    read("talentflow-applications", seedApplications),
  );
  const [notifications, setNotifications] = useState<Notification[]>(() =>
    read("talentflow-notifications", seedNotifications),
  );
  const [interviews, setInterviews] = useState<Interview[]>(() =>
    read("talentflow-interviews", seedInterviews),
  );
  const [messages, setMessages] = useState<Message[]>(() =>
    read("talentflow-messages", seedMessages),
  );
  const [savedJobs, setSavedJobs] = useState<string[]>(() =>
    read("talentflow-saved", ["j3", "j5", "j8"]),
  );
  const [users, setUsers] = useState<User[]>(() => read("talentflow-users", seedUsers));
  const [toasts, setToasts] = useState<Toast[]>([]);

 useEffect(() => {
  let mounted = true;

  const loadJobs = async () => {
    const { data, error } = await supabase
      .from("jobs")
      .select("id, title, description, company_name, location")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Jobs loading error:", error.message);
      return;
    }

    if (!mounted || !data) return;

    const remoteJobs: Job[] = data.map((item) => ({
      ...seedJobs[0],
      id: String(item.id),
      title: item.title,
      description: item.description || "",
      company: item.company_name || "Northstar Labs",
      companyId: "c1",
      logo: "NL",
      location: item.location || "",
      posted: "Recently",
      status: "active",
      approval: "approved",
      applicants: 0,
      expiresIn: 30,
    }));

    setJobs((current) => {
      const localJobs = current.filter(
        (job) => !/^\d+$/.test(job.id)
      );
      return [...remoteJobs, ...localJobs];
    });
  };

  loadJobs();

  return () => {
    mounted = false;
  };
}, []);
  useEffect(() => {
    localStorage.setItem("talentflow-jobs", JSON.stringify(jobs));
  useEffect(() => {
  if (authLoading || !user || user.role !== "recruiter") return;

  let mounted = true;

  const loadInterviews = async () => {
    const { data, error } = await supabase
      .from("interviews")
      .select("*")
      .order("interview_date", { ascending: true });

    if (error) {
      console.error("Interviews loading error:", error.message);
      return;
    }

    if (!mounted || !data) return;

    const remoteInterviews: Interview[] = data.map((item) => ({
      id: String(item.id),
      applicationId: item.application_id,
      candidateName: item.candidate_name,
      jobTitle: item.job_title,
      date: item.interview_date,
      time: item.interview_time,
      type: item.interview_type,
      link: item.meeting_link || "",
    }));

    setInterviews((current) => {
      const remoteKeys = new Set(
        remoteInterviews.map((item) => `${item.applicationId}-${item.date}-${item.time}`)
      );
      const localOnly = current.filter(
        (item) => !remoteKeys.has(`${item.applicationId}-${item.date}-${item.time}`)
      );
      return [...remoteInterviews, ...localOnly];
    });
  };

  loadInterviews();

  return () => {
    mounted = false;
  };
}, [user?.id, authLoading]);
  }, [jobs]);
 useEffect(() => {
  localStorage.setItem("talentflow-jobs", JSON.stringify(jobs));
}, [jobs]);

useEffect(() => {
    localStorage.setItem("talentflow-notifications", JSON.stringify(notifications));
  }, [notifications]);
  useEffect(() => {
    localStorage.setItem("talentflow-interviews", JSON.stringify(interviews));
  }, [interviews]);x
  useEffect(() => {
    localStorage.setItem("talentflow-messages", JSON.stringify(messages));
  }, [messages]);
  useEffect(() => {
    localStorage.setItem("talentflow-saved", JSON.stringify(savedJobs));
  }, [savedJobs]);
  useEffect(() => {
    localStorage.setItem("talentflow-users", JSON.stringify(users));
  }, [users]);

  const toast = (message: string, tone: Toast["tone"] = "success") => {
    const id = Date.now();
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 3200);
  };

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw new Error(error.message);
    if (!data.user) throw new Error("Login failed.");

    const found: User = {
      id: data.user.id,
      name: data.user.user_metadata?.name || email.split("@")[0],
      email: data.user.email || email,
      role: data.user.user_metadata?.role || "candidate",
      status: "active",
    };

    setUser(found);
    setUsers((current) => [
      ...current.filter((item) => item.id !== found.id),
      found,
    ]);
    return found;
  };
      const logout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }

  setUser(null);
  toast("You have been signed out.");
};
  const register = async (name: string, email: string, password: string, role: Role) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, role },
      },
    });

    if (error) throw new Error(error.message);
    if (!data.user) throw new Error("Account creation failed.");

    const created: User = {
      id: data.user.id,
      name,
      email,
      role,
      status: "active",
    };

    setUsers((current) => [...current, created]);
    setUser(created);
    return created;
  };
  const toggleSaved = (jobId: string) => {
    setSavedJobs((current) =>
      current.includes(jobId) ? current.filter((id) => id !== jobId) : [...current, jobId],
    );
    toast(savedJobs.includes(jobId) ? "Removed from saved jobs." : "Job saved for later.");
  };
 const apply = async (job: Job, coverLetter: string, resumeUrl = "") => {
  if (!user) throw new Error("Please sign in before applying.");

const { data: savedApplication, error } = await supabase
  .from("applications")
  .insert({
    job_id: String(job.id),
    candidate_id: user.id,
    full_name: user.name,
    email: user.email,
    phone: "",
    location: "",
    resume_url: resumeUrl,
    status: "Applied",
  })
  .select("id")
  .single();

if (error) throw new Error(error.message);
  
  const created: Application = {
    id: `APP-${String(Date.now()).slice(-6)}`,
    databaseId: savedApplication.id,
    jobId: job.id,
    candidateId: user.id,
    candidateName: user.name,
    jobTitle: job.title,
    company: job.company,
    status: "Applied",
    appliedAt: new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    coverLetter,
    resumeUrl,
  };

  setApplications((current) => [created, ...current]);
  return created;
};  const withdraw = (id: string) => {
    setApplications((current) =>
      current.map((item) => (item.id === id ? { ...item, status: "Withdrawn" } : item)),
    );
    toast("Application withdrawn.");
  };
 const updateApplication = async (id: string, status: ApplicationStatus) => {
  const application = applications.find((item) => item.id === id);

  if (application?.databaseId) {
    const { error } = await supabase
      .from("applications")
      .update({ status })
      .eq("id", application.databaseId);

    if (error) {
      console.error("Application status update error:", error.message);
      toast("Status update failed: " + error.message, "error");
      return;
    }
  } else {
    toast("Old application: database ID not available.", "error");
    return;
  }

  setApplications((current) =>
    current.map((item) => (item.id === id ? { ...item, status } : item)),
  );

  toast(`Candidate moved to ${status}.`);
};
  const addJob = async (input: Partial<Job>): Promise<Job> => {
  const { data, error } = await supabase
    .from("jobs")
    .insert({
      title: input.title || "Untitled Job",
      description: input.description || "",
      company_name: "Northstar Labs",
      location: input.location || "",
    })
    .select()
    .single();

  if (error) {
    toast(error.message, "error");
    throw new Error(error.message);
  }

  const created: Job = {
    ...seedJobs[0],
    ...input,
    id: String(data.id),
    company: data.company_name || "Northstar Labs",
    location: data.location || "",
    title: data.title,
    description: data.description || "",
    companyId: "c1",
    logo: "NL",
    posted: "Just now",
    status: input.status || "active",
    approval: "approved",
    applicants: 0,
    expiresIn: 30,
  };

  setJobs((current) => [created, ...current]);
  toast("Job published successfully.");
  return created;
};
  const updateJob = (id: string, patch: Partial<Job>) => {
    setJobs((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    toast("Job updated.");
  };
  const deleteJob = (id: string) => {
    setJobs((current) => current.filter((item) => item.id !== id));
    toast("Job deleted.");
  };
  const updateUser = (id: string, patch: Partial<User>) => {
    setUsers((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    toast("User status updated.");
  };
  const updateProfile = (patch: Partial<User>) => {
    if (!user) return;
    const next = { ...user, ...patch };
    setUser(next);
    setUsers((current) => current.map((item) => (item.id === user.id ? next : item)));
    toast("Profile saved.");
  };
  const approveJob = (id: string, approved: boolean) => {
    setJobs((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              approval: approved ? "approved" : "rejected",
              status: approved ? "active" : "closed",
            }
          : item,
      ),
    );
    toast(approved ? "Job approved and published." : "Job rejected.");
  };
  const markNotification = (id?: string) =>
    setNotifications((current) =>
      current.map((item) => (!id || item.id === id ? { ...item, read: true } : item)),
    );
  const deleteNotification = (id: string) =>
    setNotifications((current) => current.filter((item) => item.id !== id));
  const scheduleInterview = async (data: Omit<Interview, "id">) => {
  const { data: saved, error } = await supabase
    .from("interviews")
    .insert({
      application_id: data.applicationId,
      candidate_name: data.candidateName,
      job_title: data.jobTitle,
      interview_date: data.date,
      interview_time: data.time,
      interview_type: data.type,
      meeting_link: data.link,
    })
    .select("id")
    .single();

  if (error) {
    console.error("Interview save error:", error.message);
    toast("Interview save failed: " + error.message, "error");
    return;
  }

  setInterviews((current) => [
    { ...data, id: String(saved.id) },
    ...current,
  ]);

  updateApplication(data.applicationId, "Interview Scheduled");
  toast("Interview saved successfully.");
};
const sendMessage = (conversationId: string, text: string) => {
    setMessages((current) => [
      ...current,
      {
        id: `m${Date.now()}`,
        conversationId,
        sender: "me",
        text,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        read: true,
      },
    ]);
  };

  const value = useMemo(
    () => ({
      user,
      authLoading,
      users,
      jobs,
      applications,
      notifications,
      interviews,
      messages,
      savedJobs,
      toasts,
      login,
      logout,
      register,
      toggleSaved,
      apply,
      withdraw,
      updateApplication,
      addJob,
      updateJob,
      deleteJob,
      updateUser,
      updateProfile,
      approveJob,
      markNotification,
      deleteNotification,
      scheduleInterview,
      sendMessage,
      toast,
    }),
    [user, users, authLoading, jobs, applications, notifications, interviews, messages, savedJobs, toasts],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used within AppProvider");
  return value;
};

export { seedUsers };


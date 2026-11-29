import { apiClient } from "./apiClient";
import type { ApplicationStatus, Role } from "../types";

export const authService = {
  login: (email: string, password: string) => apiClient.post("/auth/login", { email, password }),
  register: (data: unknown) => apiClient.post("/auth/register", data),
  logout: () => apiClient.post("/auth/logout"),
  me: () => apiClient.get("/auth/me"),
};
export const jobService = {
  list: (query = "") => apiClient.get(`/jobs${query}`),
  get: (id: string) => apiClient.get(`/jobs/${id}`),
  create: (data: unknown) => apiClient.post("/jobs", data),
  update: (id: string, data: unknown) => apiClient.put(`/jobs/${id}`, data),
  status: (id: string, status: string) => apiClient.patch(`/jobs/${id}/status`, { status }),
  remove: (id: string) => apiClient.delete(`/jobs/${id}`),
};
export const applicationService = {
  create: (data: unknown) => apiClient.post("/applications", data),
  mine: () => apiClient.get("/applications/my"),
  updateStatus: (id: string, status: ApplicationStatus) =>
    apiClient.patch(`/applications/${id}/status`, { status }),
  withdraw: (id: string) => apiClient.delete(`/applications/${id}`),
};
export const userService = {
  profile: () => apiClient.get("/users/profile"),
  update: (data: unknown) => apiClient.put("/users/profile", data),
};
export const companyService = {
  list: () => apiClient.get("/companies"),
  get: (id: string) => apiClient.get(`/companies/${id}`),
};
export const recruiterService = {
  dashboard: () => apiClient.get("/recruiter/dashboard"),
  applicants: () => apiClient.get("/recruiter/applicants"),
  analytics: () => apiClient.get("/recruiter/analytics"),
};
export const adminService = {
  dashboard: () => apiClient.get("/admin/dashboard"),
  users: () => apiClient.get("/admin/users"),
  setStatus: (id: string, status: string) =>
    apiClient.patch(`/admin/users/${id}/status`, { status }),
};
export const messageService = {
  conversations: () => apiClient.get("/messages/conversations"),
  send: (data: unknown) => apiClient.post("/messages", data),
};
export const notificationService = {
  list: () => apiClient.get("/notifications"),
  read: (id: string) => apiClient.patch(`/notifications/${id}/read`),
  readAll: () => apiClient.patch("/notifications/read-all"),
};
export const interviewService = {
  list: () => apiClient.get("/interviews"),
  create: (data: unknown) => apiClient.post("/interviews", data),
};

export const demoCredentials: Record<Role, { email: string; password: string }> = {
  candidate: { email: "candidate@demo.com", password: "demo123" },
  recruiter: { email: "recruiter@demo.com", password: "demo123" },
  admin: { email: "admin@demo.com", password: "demo123" },
};

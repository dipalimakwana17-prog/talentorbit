import { useEffect } from "react";
import { createBrowserRouter, Navigate, Outlet, useLocation } from "react-router";
import { useApp } from "../context/AppContext";
import PublicLayout from "../layouts/PublicLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import { ForgotPasswordPage, LoginPage, RegisterPage, ResetPasswordPage } from "../pages/AuthPages";
import {
  AboutPage,
  BlogDetailPage,
  BlogPage,
  CompaniesPage,
  CompanyPage,
  ContactPage,
  HomePage,
  JobDetailsPage,
  JobsPage,
  LegalPage,
  NotFoundPage,
} from "../pages/PublicPages";
import { AdminPage, CandidatePage, RecruiterPage } from "../pages/DashboardPages";
import type { Role } from "../types";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return <Outlet />;
}
function Protected({ role }: { role: Role }) {
  const { user, authLoading } = useApp();

  if (authLoading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
export const router = createBrowserRouter([
  {
    Component: ScrollToTop,
    children: [
      {
        Component: PublicLayout,
        children: [
          { index: true, Component: HomePage },
          { path: "jobs", Component: JobsPage },
          { path: "jobs/:id", Component: JobDetailsPage },
          { path: "companies", Component: CompaniesPage },
          { path: "companies/:id", Component: CompanyPage },
          { path: "blog", Component: BlogPage },
          { path: "blog/:id", Component: BlogDetailPage },
          { path: "about", Component: AboutPage },
          { path: "contact", Component: ContactPage },
          { path: "privacy", element: <LegalPage type="privacy" /> },
          { path: "terms", element: <LegalPage type="terms" /> },
        ],
      },
      { path: "login", Component: LoginPage },
      { path: "register", Component: RegisterPage },
      { path: "forgot-password", Component: ForgotPasswordPage },
      { path: "reset-password", Component: ResetPasswordPage },
      {
  path: "candidate",
  element: <Protected role="candidate" />,
  children: [
    {
      element: <DashboardLayout role="candidate" />,
      children: [
        { index: true, element: <Navigate to="dashboard" replace /> },
        { path: "*", Component: CandidatePage },
      ],
    },
  ],
},    
{
  path: "admin",
  element: <Protected role="admin" />,
  children: [
    {
      element: <DashboardLayout role="admin" />,
      children: [
        { index: true, element: <Navigate to="dashboard" replace /> },
        { path: "*", Component: AdminPage },
      ],
    },
  ],
},
  {
  path: "recruiter",
  element: <Protected role="recruiter" />,
  children: [
    {
      element: <DashboardLayout role="recruiter" />,
      children: [
        { index: true, element: <Navigate to="dashboard" replace /> },
        { path: "*", Component: RecruiterPage },
      ],
    },
  ],
},      { path: "*", Component: NotFoundPage },
    ],
  },
], 
{
  basename: import.meta.env.BASE_URL,
});


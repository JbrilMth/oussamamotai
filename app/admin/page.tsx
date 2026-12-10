import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminSession, isAdminAuthConfigured } from "@/lib/auth";
import {
  fetchAllProjectsForAdmin,
  fetchSiteSettings,
} from "@/lib/db/repository";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

async function AdminGate() {
  await connection();
  const session = await getAdminSession();
  const authConfigured = isAdminAuthConfigured();

  if (!session) {
    return <AdminLoginForm authConfigured={authConfigured} />;
  }

  const [projects, settings] = await Promise.all([
    fetchAllProjectsForAdmin(),
    fetchSiteSettings(),
  ]);

  return (
    <AdminDashboard
      ownerEmail={session.email}
      initialProjects={projects}
      initialSettings={settings}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-page text-sm text-muted">
          Loading admin console…
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}

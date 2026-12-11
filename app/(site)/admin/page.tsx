import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { getAdminSession, isAdminAuthConfigured } from "@/lib/auth";
import {
  fetchAllProjectsForAdmin,
  fetchSiteSettings,
} from "@/lib/db/repository";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  parseLocaleCookie,
} from "@/lib/i18n";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

async function AdminGate() {
  await connection();
  const [session, cookieStore] = await Promise.all([
    getAdminSession(),
    cookies(),
  ]);
  const authConfigured = isAdminAuthConfigured();
  const initialLocale =
    parseLocaleCookie(cookieStore.get(LOCALE_COOKIE_NAME)?.value) ??
    DEFAULT_LOCALE;

  if (!session) {
    return (
      <AdminLoginForm
        authConfigured={authConfigured}
        initialLocale={initialLocale}
      />
    );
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
      initialLocale={initialLocale}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-page text-sm text-muted">
          Loading…
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}

import { redirect } from "next/navigation";

/**
 * Fallback entry for "/" when proxy.ts is bypassed.
 * Proxy resolves saved locale cookie (en or zh-CN) before reaching this page.
 */
export default function NeutralRootPage() {
  redirect("/en");
}

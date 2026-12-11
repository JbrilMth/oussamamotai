import Link from "next/link";
import { BRAND_NAME } from "@/lib/i18n";

export default function LocalizedNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-outer px-6 text-center text-ink">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
        404
      </p>
      <h1 className="mt-3 font-display text-5xl font-extrabold uppercase tracking-tight">
        Page not found · 未找到页面
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted">
        {BRAND_NAME} — The page you requested is unavailable. 你访问的页面不存在或已被移除。
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/en"
          lang="en"
          className="inline-flex items-center bg-crimson px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-crimson-hover"
        >
          Back to homepage
        </Link>
        <Link
          href="/zh"
          lang="zh-CN"
          className="inline-flex items-center border border-hairline-strong bg-surface px-6 py-2.5 text-xs font-semibold tracking-[0.1em] text-ink transition-colors hover:border-crimson"
        >
          返回首页
        </Link>
      </div>
    </main>
  );
}

"use client";

import Image from "next/image";
import { Check, Loader2, Upload } from "lucide-react";
import { useState } from "react";
import type { SiteSettings } from "@/lib/types";
import { toWhatsAppHref } from "@/lib/validation";

export function ContactSettingsForm({
  settings,
  onUpdated,
}: {
  settings: SiteSettings;
  onUpdated: (settings: SiteSettings, message: string) => void;
}) {
  const [email, setEmail] = useState(settings.contact.email ?? "");
  const [whatsAppPhone, setWhatsAppPhone] = useState(
    settings.contact.whatsAppPhone ?? ""
  );
  const [weChatContactNumber, setWeChatContactNumber] = useState(
    settings.contact.weChatContactNumber ?? ""
  );
  const [weChatId, setWeChatId] = useState(settings.contact.weChatId ?? "");
  const [weChatQrImage, setWeChatQrImage] = useState<string | null>(
    settings.contact.weChatQrImage ?? null
  );
  const [uploadingQr, setUploadingQr] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const whatsAppPreview = toWhatsAppHref(whatsAppPhone);

  async function handleQrUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingQr(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "QR image upload failed.");
      } else {
        setWeChatQrImage(data.url);
      }
    } catch {
      setError("Network error while uploading QR image.");
    } finally {
      setUploadingQr(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim() || null,
          whatsAppPhone: whatsAppPhone.trim() || null,
          weChatContactNumber: weChatContactNumber.trim() || null,
          weChatId: weChatId.trim() || null,
          weChatQrImage,
        }),
      });

      const data = (await res.json()) as {
        settings?: SiteSettings;
        error?: string;
      };
      if (!res.ok || !data.settings) {
        setError(data.error || "Failed to save contact settings.");
        setSaving(false);
        return;
      }

      onUpdated(data.settings, "Contact settings updated on live portfolio.");
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl border border-rule bg-panel p-6 sm:p-7 space-y-6"
    >
      <div className="border-b border-rule pb-4">
        <p className="text-xs uppercase tracking-[0.14em] text-amber">
          Public contact channels
        </p>
        <h2 className="mt-1 text-xl font-semibold text-ink">
          Contact settings
        </h2>
        <p className="mt-1 text-xs text-muted">
          Leave any field blank to cleanly hide that channel on the public site.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200"
        >
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="contact-email"
          className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
        >
          Gmail / Email address
        </label>
        <input
          id="contact-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="oussamamth94@gmail.com"
          className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="contact-whatsapp"
          className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
        >
          WhatsApp phone (E.164 format)
        </label>
        <input
          id="contact-whatsapp"
          type="tel"
          value={whatsAppPhone}
          onChange={(e) => setWhatsAppPhone(e.target.value)}
          placeholder="+8617757177429"
          className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
        />
        {whatsAppPreview && (
          <p className="mt-1.5 text-xs text-muted">
            Public link:{" "}
            <code className="font-mono text-ink/90">{whatsAppPreview}</code>
          </p>
        )}
      </div>

      <div className="space-y-4 border-t border-rule pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber">
          WeChat panel
        </h3>

        <div>
          <label
            htmlFor="contact-wechat-number"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
          >
            WeChat phone number
          </label>
          <input
            id="contact-wechat-number"
            type="text"
            value={weChatContactNumber}
            onChange={(e) => setWeChatContactNumber(e.target.value)}
            placeholder="+8617757177429"
            className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-wechat-id"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
          >
            WeChat ID (optional)
          </label>
          <input
            id="contact-wechat-id"
            type="text"
            value={weChatId}
            onChange={(e) => setWeChatId(e.target.value)}
            placeholder="Only shown if provided"
            className="mt-2 block w-full border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/50 focus:border-amber focus:outline-none"
          />
        </div>

        <div>
          <span className="block text-xs font-medium uppercase tracking-[0.12em] text-muted">
            WeChat QR code image (optional)
          </span>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            {weChatQrImage && (
              <Image
                src={weChatQrImage}
                alt="WeChat QR code"
                width={80}
                height={80}
                className="h-20 w-20 border border-rule bg-page object-contain"
                unoptimized={weChatQrImage.startsWith("/api/uploads/")}
              />
            )}
            <div className="flex items-center gap-3">
              <label
                htmlFor="wechat-qr-upload"
                className="inline-flex cursor-pointer items-center gap-2 border border-rule bg-page px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:border-amber hover:text-amber"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {uploadingQr
                    ? "Uploading…"
                    : weChatQrImage
                      ? "Replace QR"
                      : "Upload QR"}
                </span>
              </label>
              <input
                id="wechat-qr-upload"
                type="file"
                accept="image/webp,image/png,image/jpeg"
                onChange={handleQrUpload}
                className="sr-only"
              />
              {weChatQrImage && (
                <button
                  type="button"
                  onClick={() => setWeChatQrImage(null)}
                  className="text-xs text-muted hover:text-red-300"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={saving || uploadingQr}
          className="inline-flex items-center gap-2 border border-amber bg-amber px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-page transition-colors hover:bg-amber-hover disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Check className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Save contact settings</span>
        </button>
      </div>
    </form>
  );
}

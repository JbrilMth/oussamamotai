"use client";

import Image from "next/image";
import { ArrowUpRight, Check, Copy, Mail, MessageCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ContactSettings } from "@/lib/types";
import { formatDisplayPhone, toWhatsAppHref } from "@/lib/validation";

export function ContactSection({ contact }: { contact: ContactSettings }) {
  const [wechatOpen, setWechatOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wechatTriggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const whatsAppHref = toWhatsAppHref(contact.whatsAppPhone);
  const whatsAppDisplay = formatDisplayPhone(contact.whatsAppPhone);
  const email = contact.email?.trim() || null;
  const wechatNumber = contact.weChatContactNumber?.trim()
    ? formatDisplayPhone(contact.weChatContactNumber)
    : null;
  const hasWeChat = Boolean(
    wechatNumber || contact.weChatId || contact.weChatQrImage
  );

  useEffect(() => {
    if (!wechatOpen) return;
    closeButtonRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setWechatOpen(false);
        wechatTriggerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [wechatOpen]);

  async function handleCopyWeChat() {
    const valueToCopy = wechatNumber || contact.weChatId || "";
    if (!valueToCopy) return;
    try {
      await navigator.clipboard.writeText(valueToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      const el = document.createElement("textarea");
      el.value = valueToCopy;
      el.setAttribute("readonly", "");
      el.style.position = "absolute";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  }

  function closeWeChatDialog() {
    setWechatOpen(false);
    wechatTriggerRef.current?.focus();
  }

  const visibleChannelCount = [whatsAppHref, email, hasWeChat].filter(
    Boolean
  ).length;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-6 border-t border-hairline bg-surface"
    >
      <div className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-crimson">
              Contact
            </p>
            <h2
              id="contact-heading"
              className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-tight text-ink sm:text-5xl lg:text-6xl"
            >
              Let’s talk about your project
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-[15px]">
              Share what you are building, your timeline, or an existing site you
              want to improve. Reach out directly on the channel that works best
              for you.
            </p>
          </div>

          <div className="lg:col-span-6">
            {visibleChannelCount > 0 && (
              <div className="grid gap-px border border-hairline bg-hairline sm:grid-cols-3">
                {whatsAppHref && (
                  <a
                    href={whatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between bg-frame p-6 transition-colors hover:bg-surface-elevated"
                  >
                    <div className="flex items-center justify-between text-crimson">
                      <MessageCircle className="h-5 w-5" aria-hidden="true" />
                      <ArrowUpRight
                        className="h-4 w-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-crimson"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-8">
                      <span className="block text-sm font-semibold uppercase tracking-[0.08em] text-ink">
                        WhatsApp
                      </span>
                      <span className="mt-1 block text-xs text-muted">
                        {whatsAppDisplay}
                      </span>
                    </div>
                  </a>
                )}

                {hasWeChat && (
                  <button
                    ref={wechatTriggerRef}
                    type="button"
                    onClick={() => setWechatOpen(true)}
                    aria-haspopup="dialog"
                    aria-expanded={wechatOpen}
                    className="group flex flex-col justify-between bg-frame p-6 text-left transition-colors hover:bg-surface-elevated"
                  >
                    <div className="flex items-center justify-between text-crimson">
                      <MessageCircle className="h-5 w-5" aria-hidden="true" />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted group-hover:text-crimson">
                        Details
                      </span>
                    </div>
                    <div className="mt-8">
                      <span className="block text-sm font-semibold uppercase tracking-[0.08em] text-ink">
                        WeChat
                      </span>
                      <span className="mt-1 block text-xs text-muted">
                        {wechatNumber || contact.weChatId || "View WeChat info"}
                      </span>
                    </div>
                  </button>
                )}

                {email && (
                  <a
                    href={`mailto:${email}`}
                    className="group flex flex-col justify-between bg-frame p-6 transition-colors hover:bg-surface-elevated"
                  >
                    <div className="flex items-center justify-between text-crimson">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                      <ArrowUpRight
                        className="h-4 w-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-crimson"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-8">
                      <span className="block text-sm font-semibold uppercase tracking-[0.08em] text-ink">
                        Gmail
                      </span>
                      <span className="mt-1 block break-all text-xs text-muted">
                        {email}
                      </span>
                    </div>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Accessible WeChat modal dialog */}
      {wechatOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeWeChatDialog();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="wechat-dialog-title"
            className="w-full max-w-md border border-hairline-strong bg-surface p-6 text-ink shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-crimson">
                  Direct contact
                </p>
                <h3
                  id="wechat-dialog-title"
                  className="mt-1 text-lg font-semibold text-ink"
                >
                  Connect on WeChat
                </h3>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeWeChatDialog}
                aria-label="Close WeChat dialog"
                className="inline-flex h-9 w-9 items-center justify-center border border-hairline-strong bg-frame text-muted transition-colors hover:border-crimson hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {wechatNumber && (
                <div className="border border-hairline bg-frame p-4">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
                    WeChat number
                  </p>
                  <p className="mt-1.5 font-mono text-lg font-medium text-ink">
                    {wechatNumber}
                  </p>
                </div>
              )}

              {contact.weChatId && (
                <div className="border border-hairline bg-frame p-4">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
                    WeChat ID
                  </p>
                  <p className="mt-1.5 font-mono text-base font-medium text-ink">
                    {contact.weChatId}
                  </p>
                </div>
              )}

              {contact.weChatQrImage && (
                <div className="flex justify-center border border-hairline bg-frame p-4">
                  <Image
                    src={contact.weChatQrImage}
                    alt="Oussama WeChat QR code"
                    width={220}
                    height={220}
                    className="h-52 w-52 object-contain"
                    unoptimized={contact.weChatQrImage.startsWith(
                      "/api/uploads/"
                    )}
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {(wechatNumber || contact.weChatId) && (
                  <button
                    type="button"
                    onClick={handleCopyWeChat}
                    className="inline-flex flex-1 items-center justify-center gap-2 bg-crimson px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:bg-crimson-hover"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Number copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        Copy number
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeWeChatDialog}
                  className="inline-flex items-center justify-center border border-hairline-strong bg-frame px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:border-crimson"
                >
                  Close
                </button>
              </div>

              <p
                role="status"
                aria-live="polite"
                className="min-h-5 text-xs text-crimson"
              >
                {copied
                  ? `Copied ${wechatNumber || contact.weChatId} to clipboard.`
                  : ""}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

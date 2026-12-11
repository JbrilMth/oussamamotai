"use client";

import Image from "next/image";
import { Check, Copy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatMessage, type AppLocale, type Messages } from "@/lib/i18n";
import type { ContactSettings } from "@/lib/types";
import { formatDisplayPhone, toWhatsAppHref } from "@/lib/validation";

function MaskedBrandIcon({ src }: { src: string }) {
  return (
    <span
      aria-hidden="true"
      className="block h-9 w-9 bg-current lg:h-[38px] lg:w-[38px] xl:h-[45px] xl:w-[45px]"
      style={{
        maskImage: `url('${src}')`,
        WebkitMaskImage: `url('${src}')`,
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    />
  );
}

const ICON_BUTTON_CLASS =
  "inline-flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center border border-hairline-strong bg-frame text-ink transition-colors duration-150 hover:border-crimson hover:text-crimson focus-visible:border-crimson focus-visible:text-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson motion-reduce:transition-none lg:h-[76px] lg:w-[76px] xl:h-24 xl:w-24";

export function ContactSection({
  contact,
  locale,
  messages,
}: {
  contact: ContactSettings;
  locale: AppLocale;
  messages: Messages;
}) {
  const [wechatOpen, setWechatOpen] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle"
  );
  const wechatTriggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const isZh = locale === "zh-CN";

  const whatsAppHref = toWhatsAppHref(contact.whatsAppPhone);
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
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 2600);
    } catch {
      try {
        const el = document.createElement("textarea");
        el.value = valueToCopy;
        el.setAttribute("readonly", "");
        el.style.position = "absolute";
        el.style.left = "-9999px";
        document.body.appendChild(el);
        el.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(el);
        setCopyState(ok ? "copied" : "failed");
        window.setTimeout(() => setCopyState("idle"), 3000);
      } catch {
        setCopyState("failed");
        window.setTimeout(() => setCopyState("idle"), 3500);
      }
    }
  }

  function closeWeChatDialog() {
    setWechatOpen(false);
    wechatTriggerRef.current?.focus();
  }

  const visibleChannelCount = [whatsAppHref, hasWeChat, email].filter(
    Boolean
  ).length;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-6 border-t border-hairline bg-surface"
    >
      <div className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-crimson">
              {messages.contact.eyebrow}
            </p>
            <h2
              id="contact-heading"
              className={`mt-3 font-extrabold uppercase text-ink ${
                isZh
                  ? "cjk-glyphs text-3xl leading-[1.2] sm:text-4xl lg:text-5xl"
                  : "font-display text-4xl leading-[0.94] tracking-tight sm:text-5xl lg:text-6xl"
              }`}
            >
              {messages.contact.heading}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-[15px]">
              {messages.contact.paragraph}
            </p>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:mt-11 lg:justify-center xl:mt-2 xl:pr-10">
            {visibleChannelCount > 0 && (
              <div
                aria-label={messages.contact.channelsAriaLabel}
                className="flex items-center gap-3.5 lg:gap-6 xl:gap-10"
              >
                {whatsAppHref && (
                  <a
                    href={whatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={messages.contact.whatsappAria}
                    title={messages.contact.whatsappTitle}
                    className={ICON_BUTTON_CLASS}
                  >
                    <MaskedBrandIcon src="/portfolio/contact/whatsapp.svg" />
                  </a>
                )}

                {hasWeChat && (
                  <button
                    ref={wechatTriggerRef}
                    type="button"
                    onClick={() => setWechatOpen(true)}
                    aria-label={messages.contact.wechatAria}
                    aria-haspopup="dialog"
                    aria-expanded={wechatOpen}
                    title={messages.contact.wechatTitle}
                    className={ICON_BUTTON_CLASS}
                  >
                    <MaskedBrandIcon src="/portfolio/contact/wechat.svg" />
                  </button>
                )}

                {email && (
                  <a
                    href={`mailto:${email}`}
                    aria-label={messages.contact.gmailAria}
                    title={messages.contact.gmailTitle}
                    className={ICON_BUTTON_CLASS}
                  >
                    <MaskedBrandIcon src="/portfolio/contact/gmail.svg" />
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
                  {messages.contact.wechatDialogEyebrow}
                </p>
                <h3
                  id="wechat-dialog-title"
                  className="mt-1 text-lg font-semibold text-ink"
                >
                  {messages.contact.wechatDialogTitle}
                </h3>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeWeChatDialog}
                aria-label={messages.contact.wechatDialogClose}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-hairline-strong bg-frame text-muted transition-colors hover:border-crimson hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {wechatNumber && (
                <div className="border border-hairline bg-frame p-4">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
                    {messages.contact.wechatNumberLabel}
                  </p>
                  <p className="mt-1.5 font-mono text-lg font-medium text-ink">
                    {wechatNumber}
                  </p>
                </div>
              )}

              {contact.weChatId && (
                <div className="border border-hairline bg-frame p-4">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
                    {messages.contact.wechatIdLabel}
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
                    alt={messages.contact.wechatQrAlt}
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
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 bg-crimson px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:bg-crimson-hover"
                  >
                    {copyState === "copied" ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        {messages.contact.numberCopied}
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        {messages.contact.copyNumber}
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeWeChatDialog}
                  className="inline-flex cursor-pointer items-center justify-center border border-hairline-strong bg-frame px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:border-crimson"
                >
                  {messages.contact.close}
                </button>
              </div>

              <p
                role="status"
                aria-live="polite"
                className="min-h-5 text-xs text-crimson"
              >
                {copyState === "copied"
                  ? formatMessage(messages.contact.copiedStatus, {
                      value: wechatNumber || contact.weChatId || "",
                    })
                  : copyState === "failed"
                    ? messages.contact.copyFailed
                    : ""}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

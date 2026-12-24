"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { formatMessage } from "@/lib/ui-strings";
import type { UiStrings } from "@/lib/ui-strings";

/**
 * The contact form: the site's own Worker stores the message in its D1 table and
 * answers whether it was stored, so the status line can say exactly that.
 */
export function ContactForm({ strings }: { strings: UiStrings }) {
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [ok, setOk] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setOk(false);
      setStatus(strings.formInvalidEmail);
      return;
    }
    if (!message) {
      setOk(false);
      setStatus(strings.formEmptyMessage);
      return;
    }
    setSending(true);
    setStatus("");
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, message, path: "/contact/" }),
      });
      const out = (await response.json().catch(() => ({}))) as { stored?: boolean };
      if (response.ok && out.stored) {
        setOk(true);
        setStatus(strings.formStored);
        form.reset();
      } else {
        setOk(false);
        setStatus(
          response.status === 429
            ? strings.formRateLimited
            : formatMessage(strings.formError, { reason: String(response.status) })
        );
      }
    } catch {
      setOk(false);
      setStatus(formatMessage(strings.formError, { reason: "network" }));
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="contact-form" data-shipsite-contact onSubmit={submit} noValidate>
      <label htmlFor="contact-email">{strings.formEmail}</label>
      <input id="contact-email" name="email" type="email" autoComplete="email" placeholder={strings.formEmailPlaceholder} required />
      <label htmlFor="contact-message">{strings.formMessage}</label>
      <textarea id="contact-message" name="message" rows={6} placeholder={strings.formMessagePlaceholder} required />
      <button type="submit" className="btn btn-primary" disabled={sending} aria-busy={sending}>
        {sending ? strings.formSending : strings.formSend}
      </button>
      <p className={status ? (ok ? "ok" : "fail") : undefined} data-shipsite-status role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}

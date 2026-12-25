"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

// raijuna.com's route mails each message to the support address and keeps no copy.
// Its README, under "Message route", is the contract; it answers only our own sites'
// live addresses, so a preview or a local build always ends in "not sent".
const ROUTE = "https://www.raijuna.com/api/message";

const PANEL_ID = "contact-panel";

const NOT_SENT = "Your message was not sent.";

/** Opens the panel in the page's layout, with one of its subjects picked if the place it is opened from has one. */
export function ContactButton({ subject, className, children }: { subject?: string; className?: string; children: ReactNode }) {
  const open = () => {
    const panel = document.getElementById(PANEL_ID);

    if (!(panel instanceof HTMLDialogElement)) return;

    for (const choice of panel.querySelectorAll<HTMLInputElement>("input[type=radio]")) {
      if (choice.value === subject) choice.checked = true;
    }

    panel.showModal();
  };

  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={open}>
      {children}
    </button>
  );
}

type Sending = { step: "idle" | "sending" | "sent" } | { step: "failed"; reason: string };

/** The site's name must be the one the route lists for its address. What a visitor typed stays while the panel is closed. */
export function ContactPanel({ site, email, subjects }: { site: string; email: string; subjects: readonly string[] }) {
  const panel = useRef<HTMLDialogElement>(null);
  const sent = useRef<HTMLParagraphElement>(null);
  const [sending, setSending] = useState<Sending>({ step: "idle" });

  useEffect(() => {
    if (sending.step === "sent") sent.current?.focus();
  }, [sending]);

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (sending.step === "sending") return;
    const fields = new FormData(event.currentTarget);

    setSending({ step: "sending" });

    const reason = await fetch(ROUTE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        site,
        subject: fields.get("subject"),
        email: fields.get("email"),
        message: fields.get("message"),
        page: window.location.origin + window.location.pathname,
        trap: fields.get("reference"),
      }),
    }).then(
      async (response) => {
        if (response.ok) return null;
        const answer: { error?: string } | null = await response.json().catch(() => null);

        return answer?.error ?? NOT_SENT;
      },
      () => NOT_SENT,
    );

    setSending(reason === null ? { step: "sent" } : { step: "failed", reason });
  };

  return (
    <dialog
      ref={panel}
      id={PANEL_ID}
      className="contact"
      aria-labelledby="contact-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onClose={() => {
        if (sending.step === "sent") setSending({ step: "idle" });
      }}
    >
      <div className="contact__in">
        <div className="contact__top">
          <div>
            <p className="contact__k">Contact</p>
            <h2 className="contact__title" id="contact-title">
              Talk to us
            </h2>
          </div>
          <button type="button" className="contact__x" aria-label="Close the contact panel" onClick={() => panel.current?.close()}>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="1.75" />
            </svg>
          </button>
        </div>
        <p>Your message reaches the people who make {site}. We answer by email.</p>

        {sending.step === "sent" ? (
          <p ref={sent} className="contact__note contact__note--sent" tabIndex={-1} role="status">
            Your message was sent. We answer to the address you typed.
          </p>
        ) : (
          <form onSubmit={send}>
            <fieldset>
              <legend>What is it about?</legend>
              {subjects.map((subject) => (
                <label key={subject} className="contact__pick">
                  <input type="radio" name="subject" value={subject} required />
                  {subject}
                </label>
              ))}
            </fieldset>
            <label className="contact__field">
              <span>Your email</span>
              <input type="email" name="email" autoComplete="email" placeholder="name@example.com" maxLength={254} required />
            </label>
            <label className="contact__field">
              <span>Your message</span>
              <textarea name="message" rows={5} placeholder="What would you like to do?" maxLength={5000} required />
            </label>
            {/* People never see this field. A program that fills every field gives itself away, and the route refuses it. */}
            <div hidden>
              <input type="text" name="reference" aria-label="Leave this empty" tabIndex={-1} autoComplete="off" />
            </div>
            {sending.step === "failed" ? (
              <p className="contact__note" role="alert">
                {sending.reason} Your text is still here. You can also write to <a href={`mailto:${email}`}>{email}</a>.
              </p>
            ) : null}
            <button type="submit" className="contact__send" disabled={sending.step === "sending"}>
              {sending.step === "sending" ? "Sending…" : "Send message"}
            </button>
          </form>
        )}

        <div className="contact__small">
          <p>
            We use your address only to answer you.{" "}
            <a href="/privacy#messages" onClick={() => panel.current?.close()}>
              Privacy
            </a>
          </p>
          <p>
            Rather write an email? <a href={`mailto:${email}`}>{email}</a>
          </p>
        </div>
      </div>
    </dialog>
  );
}

"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { trackEvent } from "@/lib/analytics";
import type { ContactPageContent } from "@/lib/types";

type Status = "idle" | "sending" | "sent" | "error";

const fieldClass =
  "w-full appearance-none border-b border-chocolate/20 bg-transparent pb-3 pt-2 font-display text-xl font-light text-chocolate placeholder:text-chocolate/30 transition-colors focus:border-gold-deep focus:outline-none";

const labelClass = "spec-label text-olive";

export default function ContactForm({ copy }: { copy: ContactPageContent }) {
  const [status, setStatus] = useState<Status>("idle");
  const startedRef = useRef(false);

  const onFormFocus = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("form_start", { form_id: "contact_quote_form" });
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());

    // Honeypot trap for bots.
    if (payload.website) {
      setStatus("sent");
      form.reset();
      return;
    }

    if (!payload.name || !payload.email || !payload.message) {
      setStatus("error");
      trackEvent("form_error", { form_id: "contact_quote_form", error_type: "validation" });
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(payload.name),
          email: String(payload.email),
          phone: String(payload.phone ?? ""),
          projectType: String(payload.projectType ?? ""),
          budget: String(payload.budget ?? ""),
          message: String(payload.message),
          website: String(payload.website ?? ""),
          source: "website",
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (!res.ok) {
        setStatus("error");
        trackEvent("form_error", { form_id: "contact_quote_form", error_type: "submission" });
        return;
      }

      trackEvent("generate_lead", {
        form_id: "contact_quote_form",
        project_type: String(payload.projectType ?? ""),
        budget_range: String(payload.budget ?? ""),
        source: "website",
      });
      startedRef.current = false;
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
      trackEvent("form_error", { form_id: "contact_quote_form", error_type: "submission" });
    }
  };

  if (status === "sent") {
    return (
      <div className="rounded-[3px] border border-gold/40 bg-sand p-8 md:p-12">
        <p className="spec-label text-olive">{copy.successEyebrow}</p>
        <h3 className="mt-4 font-display text-[clamp(2rem,1.4rem+1.8vw,3rem)] font-light text-chocolate">{copy.successTitle}</h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-taupe-deep">
          {copy.successBody}
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-7 text-[10px] uppercase tracking-[0.18em] text-gold-deep hover:text-chocolate"
        >
          {copy.successResetLabel}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} onFocusCapture={onFormFocus} className="space-y-9">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-9 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="name">
            Your name *
          </label>
          <input id="name" name="name" required placeholder="Ananya Menon" className={fieldClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="phone">
            Phone
          </label>
          <input id="phone" name="phone" placeholder="+91 90000 00000" className={fieldClass} />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="email">
          Email *
        </label>
        <input id="email" name="email" type="email" required placeholder="you@example.com" className={fieldClass} />
      </div>

      <div className="grid gap-9 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="projectType">
            Project type
          </label>
          <select
            id="projectType"
            name="projectType"
            defaultValue={copy.projectTypeOptions[0] ?? "New home"}
            className={`${fieldClass} text-chocolate`}
          >
            {copy.projectTypeOptions.map((option) => (
              <option key={option} className="bg-ivory text-chocolate" value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="budget">
            Approximate budget
          </label>
          <select
            id="budget"
            name="budget"
            defaultValue={copy.budgetOptions[0] ?? "To be discussed"}
            className={`${fieldClass} text-chocolate`}
          >
            {copy.budgetOptions.map((option) => (
              <option key={option} className="bg-ivory text-chocolate" value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="message">
          Tell us about the project *
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={4}
          placeholder="Where is the site, what are you imagining, and when would you like to start?"
          className={`${fieldClass} resize-none`}
        />
      </div>

      {status === "error" && (
        <p className="text-xs text-[#9E3B2B]">
          Something went wrong. Please check your name, email and message, or email info@griharoopam.com directly.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-5 pt-2">
        <button
          type="submit"
          disabled={status === "sending"}
          data-track-skip="true"
          className="tap-44 inline-flex items-center gap-3 rounded-full bg-chocolate px-8 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-gold hover:text-chocolate disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : copy.submitLabel}
        </button>
        <p className="text-[10px] uppercase tracking-[0.16em] text-taupe">
          {copy.replyNote}
        </p>
      </div>
    </form>
  );
}

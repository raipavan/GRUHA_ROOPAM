"use client";

import { useState } from "react";
import type { FormEvent } from "react";

type Status = "idle" | "sending" | "sent" | "error";

const fieldClass =
  "w-full appearance-none border-b border-line bg-transparent py-3 text-sm text-chocolate placeholder:text-taupe/60 transition-colors focus:border-gold focus:outline-none";

const labelClass = "text-[9px] uppercase tracking-[0.2em] text-taupe";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());

    if (!payload.name || !payload.email || !payload.message) {
      setStatus("error");
      return;
    }

    setStatus("sending");
    const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_URL?.replace(/\/$/, "");
    if (strapiUrl) {
      try {
        await fetch(`${strapiUrl}/api/enquiries`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: {
              name: String(payload.name),
              email: String(payload.email),
              phone: String(payload.phone ?? ""),
              projectType: String(payload.projectType ?? ""),
              budget: String(payload.budget ?? ""),
              message: String(payload.message),
              source: "website",
            },
          }),
          signal: AbortSignal.timeout(6000),
        });
      } catch {
        // Ignore unreachable Strapi instance on pure static hosting.
      }
    }
    setStatus("sent");
    form.reset();
  };

  if (status === "sent") {
    return (
      <div className="border border-chocolate/20 bg-sand/50 p-8 md:p-10">
        <p className="eyebrow">Thank you</p>
        <h3 className="mt-4 font-display text-3xl text-chocolate">Your note is with us.</h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-taupe-deep">
          A member of the studio will get back to you within one working day. If it is urgent,
          call us directly — we answer our own phones.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-7 text-[10px] uppercase tracking-[0.18em] text-gold-deep hover:text-chocolate"
        >
          Send another enquiry →
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-7">
      <div className="grid gap-7 sm:grid-cols-2">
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

      <div className="grid gap-7 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="projectType">
            Project type
          </label>
          <select id="projectType" name="projectType" defaultValue="New home" className={`${fieldClass} text-chocolate`}>
            <option className="bg-ivory text-chocolate" value="New home">New home</option>
            <option className="bg-ivory text-chocolate" value="Interiors">Interiors</option>
            <option className="bg-ivory text-chocolate" value="Commercial">Commercial</option>
            <option className="bg-ivory text-chocolate" value="Renovation">Renovation</option>
            <option className="bg-ivory text-chocolate" value="Something else">Something else</option>
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="budget">
            Approximate budget
          </label>
          <select id="budget" name="budget" defaultValue="To be discussed" className={`${fieldClass} text-chocolate`}>
            <option className="bg-ivory text-chocolate" value="To be discussed">To be discussed</option>
            <option className="bg-ivory text-chocolate" value="Under ₹50L">Under ₹50L</option>
            <option className="bg-ivory text-chocolate" value="₹50L – ₹1Cr">₹50L – ₹1Cr</option>
            <option className="bg-ivory text-chocolate" value="₹1Cr – ₹3Cr">₹1Cr – ₹3Cr</option>
            <option className="bg-ivory text-chocolate" value="₹3Cr+">₹3Cr+</option>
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
          Something went wrong. Please check your name, email and message, or call us directly.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-5 pt-2">
        <button type="submit" disabled={status === "sending"} className="btn-solid disabled:opacity-60">
          {status === "sending" ? "Sending…" : "Send enquiry"}
        </button>
        <p className="text-[10px] uppercase tracking-[0.16em] text-taupe">
          We reply within one working day
        </p>
      </div>
    </form>
  );
}

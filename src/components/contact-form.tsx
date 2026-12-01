"use client";

import { useState } from "react";
import { business } from "@/lib/business";
import { Button } from "./ui";

const field =
  "w-full rounded-lg border border-line bg-surface px-4 py-3 text-base text-ink " +
  "placeholder:text-muted transition-colors duration-150 ease-standard " +
  "hover:border-primary focus:border-primary focus-visible:outline-2 disabled:opacity-50";
const label = "block text-sm font-semibold text-ink";

export function ContactForm() {
  const [v, setV] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
    website: "",
  });
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const set =
    (k: keyof typeof v) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setV((p) => ({ ...p, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (
      !v.name.trim() ||
      !v.message.trim() ||
      (!v.phone.trim() && !v.email.trim())
    ) {
      setError("Please add your name, a message, and a phone number or email.");
      return;
    }
    setState("sending");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      if (!r.ok) {
        const d = (await r.json().catch(() => ({}))) as { error?: string };
        throw new Error(d.error ?? "Something went wrong.");
      }
      setState("sent");
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div
        role="status"
        className="rounded-sm border border-primary bg-surface p-6 shadow-sm"
      >
        <h3 className="text-lg font-bold">Message sent</h3>
        <p className="mt-3 text-base text-muted">
          Thanks, we will get back to you. For anything urgent, call{" "}
          <a
            href={business.phoneHref}
            className="font-semibold text-primary underline"
          >
            {business.phone}
          </a>
          .
        </p>
      </div>
    );
  }

  const busy = state === "sending";
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        value={v.website}
        onChange={set("website")}
      />
      {error ? (
        <p
          role="alert"
          className="rounded-sm border border-[#b3261e] bg-surface px-4 py-3 text-sm text-[#b3261e]"
        >
          {error}
        </p>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={label}>
          Your name
          <input name="name" className={`${field} mt-2`} value={v.name} onChange={set("name")} autoComplete="name" maxLength={100} required disabled={busy} />
        </label>
        <label className={label}>
          Phone number
          <input name="phone" type="tel" inputMode="tel" className={`${field} mt-2`} value={v.phone} onChange={set("phone")} autoComplete="tel" maxLength={30} disabled={busy} />
        </label>
      </div>
      <label className={label}>
        Email
        <input name="email" type="email" className={`${field} mt-2`} value={v.email} onChange={set("email")} autoComplete="email" maxLength={200} disabled={busy} />
      </label>
      <label className={label}>
        Message
        <textarea name="message" rows={5} className={`${field} mt-2`} value={v.message} onChange={set("message")} maxLength={3000} required disabled={busy} />
      </label>
      <div>
        <Button type="submit" disabled={busy}>
          {busy ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}

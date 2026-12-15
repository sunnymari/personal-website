import { useMemo, useState } from "react";
import {
  HARDWARE_OPTIONS,
  clearHardwareSignups,
  downloadHardwareSignups,
  loadHardwareSignups,
  saveHardwareSignup,
  submitWaitlist,
} from "./hardwareInterest.js";

const emptyForm = {
  name: "",
  email: "",
  city: "",
  utility: "",
  hardware: "both",
  notes: "",
};

export default function HardwareInterest({ SproutIcon }) {
  const [form, setForm] = useState(emptyForm);
  const [signups, setSignups] = useState(() =>
    typeof localStorage !== "undefined" ? loadHardwareSignups() : [],
  );
  const [submitted, setSubmitted] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const count = signups.length;
  const hardwareLabel = useMemo(() => {
    const map = Object.fromEntries(HARDWARE_OPTIONS.map((o) => [o.id, o.label]));
    return (id) => map[id] || id;
  }, []);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
    setSubmitted(false);
    setStatusMsg("");
  }

  async function onSubmit(e) {
    e.preventDefault();
    const email = form.email.trim();
    const name = form.name.trim();
    if (!name || !email) {
      setError("Name and email help us follow up when Sprout hardware ships.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("That email doesn’t look quite right.");
      return;
    }

    const entry = {
      name,
      email,
      city: form.city.trim(),
      utility: form.utility.trim(),
      hardware: form.hardware,
      notes: form.notes.trim(),
    };

    setSending(true);
    setError("");
    try {
      const result = await submitWaitlist(entry);
      const next = saveHardwareSignup({ ...entry, deliveredVia: result.via });
      setSignups(next);
      setForm(emptyForm);
      setSubmitted(true);
      setStatusMsg(
        result.data?.message ||
          "You’re on the list — we’ll email you when Sprout hardware is ready.",
      );
    } catch (err) {
      setError(
        err?.message ||
          "Couldn’t send right now. Email marissacurry@berkeley.edu and we’ll add you.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="max-w-5xl mx-auto px-6 pb-16" aria-label="Sprout hardware interest">
      <div className="grid md:grid-cols-5 gap-8">
        <div
          className="md:col-span-3 rounded-2xl p-6 sm:p-8"
          style={{
            background: "var(--sprout-surface)",
            border: "1px solid var(--sprout-line)",
            boxShadow: "var(--sprout-shadow)",
          }}
        >
          <div className="flex items-center gap-2 text-sm font-extrabold mb-2" style={{ color: "var(--sprout-accent)" }}>
            <SproutIcon size={18} />
            Sprout hardware waitlist
          </div>
          <h2 className="display-font text-3xl font-semibold" style={{ color: "var(--sprout-ink)" }}>
            Help us build the companion device
          </h2>
          <p className="text-sm font-semibold text-stone-600 mt-2 max-w-xl leading-relaxed">
            Leave your email and what you want. Signups go to{" "}
            <a href="mailto:marissacurry@berkeley.edu" style={{ color: "#7A9464", fontWeight: 800 }}>
              marissacurry@berkeley.edu
            </a>{" "}
            so we can actually follow up when Sprout ships.
          </p>

          <form className="mt-6 grid gap-4" onSubmit={onSubmit}>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block text-sm font-bold" style={{ color: "var(--sprout-ink)" }}>
                Name
                <input
                  className="dcw-input mt-1.5"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Marissa"
                  autoComplete="name"
                  required
                />
              </label>
              <label className="block text-sm font-bold" style={{ color: "var(--sprout-ink)" }}>
                Email
                <input
                  className="dcw-input mt-1.5"
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="you@email.com"
                  autoComplete="email"
                  required
                />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block text-sm font-bold" style={{ color: "var(--sprout-ink)" }}>
                City / region
                <input
                  className="dcw-input mt-1.5"
                  value={form.city}
                  onChange={(e) => update("city", e.target.value)}
                  placeholder="Ashburn, VA"
                  autoComplete="address-level2"
                />
              </label>
              <label className="block text-sm font-bold" style={{ color: "var(--sprout-ink)" }}>
                Utility (optional)
                <input
                  className="dcw-input mt-1.5"
                  value={form.utility}
                  onChange={(e) => update("utility", e.target.value)}
                  placeholder="PG&E, Dominion, ComEd…"
                />
              </label>
            </div>

            <fieldset>
              <legend className="text-sm font-bold" style={{ color: "var(--sprout-ink)" }}>
                Hardware interest
              </legend>
              <div className="mt-2 grid sm:grid-cols-2 gap-2">
                {HARDWARE_OPTIONS.map((opt) => (
                  <label
                    key={opt.id}
                    className="flex items-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-semibold cursor-pointer"
                    style={{
                      background: form.hardware === opt.id ? "var(--sprout-pale)" : "rgba(250,246,240,0.9)",
                      color: form.hardware === opt.id ? "var(--sprout-accent)" : "var(--sprout-ink)",
                      border: "1px solid var(--sprout-line)",
                    }}
                  >
                    <input
                      type="radio"
                      name="hardware"
                      value={opt.id}
                      checked={form.hardware === opt.id}
                      onChange={() => update("hardware", opt.id)}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="block text-sm font-bold" style={{ color: "var(--sprout-ink)" }}>
              Notes for the Sprout build
              <textarea
                className="dcw-input mt-1.5"
                rows={3}
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="TOU plan hours, must-have features, wall color vibes…"
              />
            </label>

            {error ? (
              <p className="text-sm font-bold" style={{ color: "#C9634B" }}>
                {error}
              </p>
            ) : null}
            {submitted ? (
              <p className="text-sm font-bold" style={{ color: "#4F6440" }}>
                {statusMsg}
              </p>
            ) : null}

            <button
              type="submit"
              className="dcw-tab justify-self-start"
              disabled={sending}
              style={{
                background: "var(--sprout-pale)",
                color: "var(--sprout-accent)",
                boxShadow: "none",
                border: "1px solid #a1d7bd",
                opacity: sending ? 0.7 : 1,
              }}
            >
              {sending ? "Sending…" : "Join hardware waitlist"}
            </button>
          </form>
        </div>

        <div
          className="md:col-span-2 rounded-2xl p-6"
          style={{
            background: "var(--sprout-dark)",
            color: "#FAF6F0",
          }}
        >
          <div className="display-font text-xl font-bold">Emails are collected</div>
          <p className="text-xs font-semibold mt-1" style={{ color: "#b7cec4" }}>
            Each signup is emailed to marissacurry@berkeley.edu. A local copy stays on this browser
            as backup ({count} here). First FormSubmit delivery may ask you to confirm the inbox once.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="dcw-tab"
              disabled={!count}
              onClick={() => downloadHardwareSignups(signups)}
              style={{
                background: count ? "var(--sprout-pale)" : "#4a655d",
                color: count ? "var(--sprout-accent)" : "#b7cec4",
                opacity: count ? 1 : 0.7,
              }}
            >
              Export local JSON
            </button>
            <button
              type="button"
              className="dcw-tab"
              disabled={!count}
              onClick={() => {
                clearHardwareSignups();
                setSignups([]);
                setSubmitted(false);
                setStatusMsg("");
              }}
              style={{
                background: "transparent",
                color: "#d8e9e2",
                border: "1.5px solid #55554A",
              }}
            >
              Clear local
            </button>
          </div>

          <ul className="mt-5 space-y-3 max-h-72 overflow-auto p-0 m-0 list-none">
            {signups.length === 0 ? (
              <li className="text-sm font-semibold" style={{ color: "#b7cec4" }}>
                No local backups yet — be the first signup.
              </li>
            ) : (
              signups.slice(0, 8).map((s) => (
                <li
                  key={s.id}
                  className="rounded-2xl px-3.5 py-3"
                  style={{ background: "rgba(242,198,194,0.1)" }}
                >
                  <div className="text-sm font-bold" style={{ color: "var(--sprout-pale)" }}>
                    {s.name}
                  </div>
                  <div className="text-xs font-semibold" style={{ color: "#d8e9e2" }}>
                    {s.email}
                    {s.city ? ` · ${s.city}` : ""}
                  </div>
                  <div className="text-xs font-semibold mt-1" style={{ color: "#b7cec4" }}>
                    {hardwareLabel(s.hardware)}
                    {s.utility ? ` · ${s.utility}` : ""}
                    {s.deliveredVia ? ` · via ${s.deliveredVia}` : ""}
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}

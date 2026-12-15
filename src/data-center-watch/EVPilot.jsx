import { useRef, useState } from "react";
import { chargingCalendarFile, pacificInput, parsePacific, planCharge, readChargingCSV, readRates } from "./ev2a.js";

const rateLabels = { off: "Off-peak (midnight–3 p.m.)", partial: "Partial-peak (3–4 p.m. and 9 p.m.–midnight)", peak: "Peak (4–9 p.m.)" };
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const date = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", dateStyle: "medium", timeStyle: "short" });
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });

export default function EVPilot() {
  const [verify, setVerify] = useState(false);
  const [fields, setFields] = useState(() => ({
    from: pacificInput(Math.ceil(Date.now() / 60_000) * 60_000),
    until: pacificInput(Date.now() + 14 * 3600_000), energy: "", power: "", off: "", partial: "", peak: "",
  }));
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [study, setStudy] = useState({});
  const [studyError, setStudyError] = useState("");
  const imports = useRef({});
  const rates = readRates(fields);

  function clearStudy() {
    imports.current = {};
    setStudy({});
    setStudyError("");
  }

  function change(key, value) {
    setFields(current => ({ ...current, [key]: value }));
    setResult(null);
    setError("");
    if (key in rateLabels) clearStudy();
  }

  function calculate(event) {
    event.preventDefault();
    const from = parsePacific(fields.from), until = parsePacific(fields.until);
    if (from === null || until === null) {
      setError("Enter unambiguous Pacific times. Choose a different time if an hour repeats or is skipped on a clock-change day.");
      return;
    }
    if (from < Math.floor(Date.now() / 60_000) * 60_000) {
      setError("Choose an available start time at or after the current time.");
      return;
    }
    const next = verify && rates && planCharge({ from, until, rates, energy: Number(fields.energy), power: Number(fields.power) });
    setResult(next || null);
    setError(next ? "" : "Confirm EV2-A, enter all three bill rates, and choose a window within 48 hours that can fit the charge.");
  }

  async function importFile(slot, file) {
    if (!file || !verify || !rates) return;
    const request = Symbol(slot);
    imports.current[slot] = request;
    setStudyError("");
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error("Choose a CSV under 5 MB.");
      const report = readChargingCSV(await file.text(), rates);
      if (imports.current[slot] === request) setStudy(current => ({ ...current, [slot]: report }));
    } catch (failure) {
      if (imports.current[slot] !== request) return;
      setStudy(current => ({ ...current, [slot]: null }));
      setStudyError(failure.message);
    }
  }

  const input = (key, label, type = "number", extra = {}) => (
    <label className="block font-bold text-sm">
      {label}
      <input className="dcw-input mt-1.5" type={type} value={fields[key]}
        onChange={event => change(key, event.target.value)} required {...extra} />
    </label>
  );
  const ready = study.baseline && study.trial;
  const ordered = ready && study.baseline.end <= study.trial.start;
  const summary = value => value === null ? "No charging recorded" : value;

  return (
    <section className="max-w-5xl mx-auto px-6 pb-16 space-y-5" aria-label="EV charging pilot">
      <div className="sprout-panel p-6 sm:p-8 text-stone-800">
        <h2 className="display-font text-3xl font-semibold">EV charging pilot</h2>
        <p className="mt-2">For households on PG&amp;E Home Charging EV2-A. Off-peak starts at midnight Pacific, every day.</p>
        <a className="inline-block mt-2 underline font-bold" href="https://ev.pge.com/rates">PG&amp;E rate windows</a>
      </div>
      <form onSubmit={calculate} className="sprout-panel p-6 sm:p-8 grid gap-4 text-stone-800">
        <h3 className="display-font text-2xl">Plan my charge</h3>
        <label className="flex items-start gap-2 font-bold"><input className="mt-1" type="checkbox" checked={verify}
          onChange={event => { setVerify(event.target.checked); setResult(null); setError(""); clearStudy(); }} /> My bill lists PG&amp;E EV2-A.</label>
        <div className="grid sm:grid-cols-2 gap-4">
          {input("from", "Available to plug in (Pacific)", "datetime-local")}
          {input("until", "Ready by (Pacific)", "datetime-local")}
          {input("energy", "Energy to add at the charger (kWh)", "number", { min: "0.1", max: "300", step: "any" })}
          {input("power", "Charging power (kW)", "number", { min: "0.1", max: "50", step: "any" })}
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {Object.entries(rateLabels).map(([band, label]) => <div key={band}>{input(band, `${label} ($/kWh)`, "number", { min: "0", max: "100", step: "any" })}</div>)}
        </div>
        <p className="text-sm">Use the energy rates from your bill for these dates. Estimates cover electricity used to charge.</p>
        <button className="sprout-action w-fit disabled:opacity-60" type="submit" disabled={!verify}>Find my charging time</button>
        {error && <p role="alert">{error}</p>}
        {result && <div className="rounded-xl border border-[var(--sprout-line)] bg-white p-4" aria-live="polite">
          <strong>Start charging {date.format(result.start)} Pacific.</strong>
          <p>Estimated finish {date.format(result.finish)} Pacific.</p>
          <p className="mt-1">{dollars.format(result.cost)} estimated energy charge vs. {dollars.format(result.baseline)} if you start as soon as you can plug in.</p>
          <p className="mt-1">Set the start time in your car or charger.</p>
          <a className="inline-block mt-2 underline font-bold"
            href={`data:text/calendar;charset=utf-8,${encodeURIComponent(chargingCalendarFile(result.start))}`}
            download="sprout-ev-charging.ics">Add a calendar reminder</a>
        </div>}
      </form>
      <div className="sprout-panel p-6 sm:p-8 grid gap-3 text-stone-800">
        <h3 className="display-font text-2xl">Compare pilot weeks</h3>
        <p>Use exports from the same EV charger. Compare one baseline week with one reminder week. Your files stay in this browser.</p>
        <p className="text-sm">Use complete Pacific-time days with timestamp and kwh columns. Optional minutes and rate_usd_per_kwh columns let you supply shorter intervals and their actual rates. Without interval rates, Sprout uses the bill rates entered above.</p>
        {["baseline", "trial"].map(slot => <label className="font-bold capitalize" key={slot}>{slot} CSV
          <input className="block mt-1" type="file" accept=".csv,text/csv" disabled={!verify || !rates}
            onChange={event => { void importFile(slot, event.target.files?.[0]); event.target.value = ""; }} />
          {study[slot] && <span className="block text-sm font-normal">File ready</span>}
        </label>)}
        {studyError && <p role="alert">{studyError}</p>}
        {ready && !ordered && <p role="alert">Choose a trial period after the baseline period.</p>}
        {ordered && <dl className="grid sm:grid-cols-2 gap-4" aria-live="polite">
          <div><dt className="font-bold">Charging during 4–9 p.m.</dt>
            <dd>{[study.baseline, study.trial].map(period => summary(period.peakShare === null ? null : percent.format(period.peakShare))).join(" → ")}</dd></div>
          <div><dt className="font-bold">Energy cost per kWh charged</dt>
            <dd>{[study.baseline, study.trial].map(period => summary(period.costPerKWh === null ? null : dollars.format(period.costPerKWh))).join(" → ")}</dd></div>
        </dl>}
      </div>
    </section>
  );
}

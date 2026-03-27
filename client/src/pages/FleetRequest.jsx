import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";

const EMPTY_VEHICLE = { make: "", model: "", year: "", licensePlate: "", notes: "" };

const REQUEST_TYPES = [
  { value: "REPAIR",     label: "Repair Services",      desc: "Schedule repairs for one or more vehicles" },
  { value: "BULK_PARTS", label: "Bulk Parts Quote",     desc: "Get pricing on parts across your fleet" },
  { value: "BOTH",       label: "Repairs + Parts",      desc: "We need both repairs and parts" },
];

export default function FleetRequest() {
  const [form, setForm] = useState({
    companyName: "", contactName: "", contactEmail: "",
    contactPhone: "", fleetSize: "", requestType: "BOTH",
    message: "", partsRequested: "",
  });
  const [vehicles, setVehicles] = useState([{ ...EMPTY_VEHICLE }]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const setField = (f) => (e) => {
    setForm(prev => ({ ...prev, [f]: e.target.value }));
    setErrors(prev => ({ ...prev, [f]: undefined, _global: undefined }));
  };

  // Vehicle helpers
  const setVehicleField = (idx, field) => (e) => {
    setVehicles(prev => prev.map((v, i) => i === idx ? { ...v, [field]: e.target.value } : v));
    setErrors(prev => ({ ...prev, [`vehicles.${idx}.${field}`]: undefined }));
  };

  const addVehicle = () => setVehicles(prev => [...prev, { ...EMPTY_VEHICLE }]);
  const removeVehicle = (idx) => setVehicles(prev => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    try {
      const payload = {
        ...form,
        fleetSize: Number(form.fleetSize),
        contactPhone:   form.contactPhone   || undefined,
        partsRequested: form.partsRequested || undefined,
        vehicles: vehicles.map(v => ({
          ...v,
          year: Number(v.year),
          licensePlate: v.licensePlate || undefined,
          notes:        v.notes        || undefined,
        })),
      };
      await api.post("/fleet", payload);
      setSuccess(true);
    } catch (err) {
      if (err.response?.data?.errors) {
        const map = {};
        err.response.data.errors.forEach(e => { map[e.field] = e.message; });
        setErrors(map);
      } else {
        setErrors({ _global: err.response?.data?.error || "Something went wrong. Please try again." });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (success) return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-24 text-center">
      <div className="text-6xl mb-6">🚛</div>
      <h1 className="font-display text-5xl tracking-wider mb-4">REQUEST RECEIVED</h1>
      <p className="text-white/60 mb-2 max-w-md mx-auto">
        Your fleet inquiry has been submitted. Our team will review your vehicles and requirements and get back to you shortly.
      </p>
      <p className="text-sm text-white/30 mb-10">Confirmation sent to <span className="text-white/50">{form.contactEmail}</span></p>
      <div className="flex flex-wrap gap-4 justify-center">
        <Link to="/fleet" className="bg-brand-600 hover:bg-brand-500 text-white font-semibold px-8 py-3 rounded-xl transition-colors">
          Back to Fleet
        </Link>
        <Link to="/parts" className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold px-8 py-3 rounded-xl transition-colors">
          Browse Parts
        </Link>
      </div>
    </main>
  );

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <Link to="/fleet" className="text-sm text-white/40 hover:text-white transition-colors mb-8 inline-block">
        ← Fleet Program
      </Link>

      <div className="mb-10">
        <h1 className="font-display text-5xl tracking-wider mb-2">FLEET REQUEST</h1>
        <p className="text-white/50">Submit your company's vehicles and service needs. No account required.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {errors._global && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3">{errors._global}</div>
        )}

        {/* Company info */}
        <Section title="Company Information">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Company Name" error={errors.companyName} colSpan>
              <input value={form.companyName} onChange={setField("companyName")} placeholder="Acme Logistics Ltd." className={ic(errors.companyName)} />
            </Field>
            <Field label="Contact Name" error={errors.contactName}>
              <input value={form.contactName} onChange={setField("contactName")} placeholder="Jane Smith" className={ic(errors.contactName)} />
            </Field>
            <Field label="Contact Email" error={errors.contactEmail}>
              <input type="email" value={form.contactEmail} onChange={setField("contactEmail")} placeholder="jane@company.com" className={ic(errors.contactEmail)} />
            </Field>
            <Field label="Phone (optional)" error={errors.contactPhone}>
              <input value={form.contactPhone} onChange={setField("contactPhone")} placeholder="+1 (555) 000-0000" className={ic(errors.contactPhone)} />
            </Field>
            <Field label="Total Fleet Size" error={errors.fleetSize}>
              <input type="number" min="1" value={form.fleetSize} onChange={setField("fleetSize")} placeholder="e.g. 12" className={ic(errors.fleetSize)} />
            </Field>
          </div>
        </Section>

        {/* Request type */}
        <Section title="What Do You Need?">
          <div className="grid sm:grid-cols-3 gap-3">
            {REQUEST_TYPES.map(t => (
              <button
                key={t.value} type="button"
                onClick={() => { setForm(f => ({ ...f, requestType: t.value })); }}
                className={`text-left p-4 rounded-xl border transition-all ${
                  form.requestType === t.value
                    ? "border-brand-500 bg-brand-500/10 text-white"
                    : "border-white/10 bg-dark-700 text-white/60 hover:border-white/20"
                }`}
              >
                <p className="font-semibold text-sm mb-1">{t.label}</p>
                <p className="text-xs text-white/40 leading-snug">{t.desc}</p>
              </button>
            ))}
          </div>
        </Section>

        {/* Vehicles */}
        <Section title={`Vehicles (${vehicles.length})`} action={
          vehicles.length < 50 && (
            <button type="button" onClick={addVehicle}
              className="text-xs text-brand-500 hover:text-brand-400 font-semibold transition-colors">
              + Add Vehicle
            </button>
          )
        }>
          <div className="space-y-4">
            {vehicles.map((v, idx) => (
              <div key={idx} className="bg-dark-700 border border-white/5 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Vehicle {idx + 1}</p>
                  {vehicles.length > 1 && (
                    <button type="button" onClick={() => removeVehicle(idx)}
                      className="text-xs text-red-500/50 hover:text-red-400 transition-colors">Remove</button>
                  )}
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  <Field label="Make" error={errors[`vehicles.${idx}.make`]}>
                    <input value={v.make} onChange={setVehicleField(idx, "make")} placeholder="Toyota" className={ic(errors[`vehicles.${idx}.make`])} />
                  </Field>
                  <Field label="Model" error={errors[`vehicles.${idx}.model`]}>
                    <input value={v.model} onChange={setVehicleField(idx, "model")} placeholder="Camry" className={ic(errors[`vehicles.${idx}.model`])} />
                  </Field>
                  <Field label="Year" error={errors[`vehicles.${idx}.year`]}>
                    <input type="number" min="1900" max="2027" value={v.year} onChange={setVehicleField(idx, "year")} placeholder="2020" className={ic(errors[`vehicles.${idx}.year`])} />
                  </Field>
                  <Field label="License Plate (optional)" error={errors[`vehicles.${idx}.licensePlate`]}>
                    <input value={v.licensePlate} onChange={setVehicleField(idx, "licensePlate")} placeholder="ABC-1234" className={ic(errors[`vehicles.${idx}.licensePlate`])} />
                  </Field>
                  <Field label="Repair Notes (optional)" error={errors[`vehicles.${idx}.notes`]} colSpan>
                    <input value={v.notes} onChange={setVehicleField(idx, "notes")} placeholder="e.g. Oil change, brake check" className={ic(errors[`vehicles.${idx}.notes`])} />
                  </Field>
                </div>
              </div>
            ))}
          </div>
          {errors["vehicles"] && <p className="text-xs text-red-400 mt-2">{errors["vehicles"]}</p>}
        </Section>

        {/* Message */}
        <Section title="Additional Details">
          <Field label="General Message" error={errors.message}>
            <textarea rows={4} value={form.message} onChange={setField("message")}
              placeholder="Describe the work needed, urgency, preferred timeline, etc."
              className={ic(errors.message) + " resize-none"} />
          </Field>

          {(form.requestType === "BULK_PARTS" || form.requestType === "BOTH") && (
            <Field label="Parts List (optional)" error={errors.partsRequested}
              hint="List parts by name or SKU, e.g. '10x oil filters SKU-123, 5x brake pads'">
              <textarea rows={4} value={form.partsRequested} onChange={setField("partsRequested")}
                placeholder="List the parts you need across your fleet..."
                className={ic(errors.partsRequested) + " resize-none mt-4"} />
            </Field>
          )}
        </Section>

        <button
          type="submit" disabled={submitting}
          className="w-full bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl transition-all hover:shadow-lg hover:shadow-brand-600/30 text-sm"
        >
          {submitting ? "Submitting..." : `Submit Fleet Request (${vehicles.length} vehicle${vehicles.length !== 1 ? "s" : ""})`}
        </button>
      </form>
    </main>
  );
}

function Section({ title, children, action }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-white/80 text-sm tracking-wider uppercase">{title}</h2>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, error, children, colSpan, hint }) {
  return (
    <div className={colSpan ? "sm:col-span-2" : ""}>
      <label className="block text-xs text-white/50 mb-1.5">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-white/30 mt-1">{hint}</p>}
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}

function ic(error) {
  return `w-full bg-dark-600 border ${error ? "border-red-500/50" : "border-white/10"} rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none focus:border-brand-500 transition-colors`;
}

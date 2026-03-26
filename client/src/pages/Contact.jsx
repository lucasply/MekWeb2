import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import api from "../lib/api";

const TYPES = [
  { value: "GENERAL", label: "General Question" },
  { value: "PART_REQUEST", label: "Part Request" },
  { value: "REPAIR", label: "Repair Service" },
];

export default function Contact() {
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    subject: searchParams.get("subject") || "",
    message: "",
    type: "GENERAL",
    partId: searchParams.get("partId") || "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const set = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
    setErrors(err => ({ ...err, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      const payload = { ...form };
      if (!payload.partId) delete payload.partId;
      await api.post("/inquiries", payload);
      setSuccess(true);
    } catch (err) {
      if (err.response?.data?.errors) {
        const map = {};
        err.response.data.errors.forEach(e => { map[e.field] = e.message; });
        setErrors(map);
      } else {
        setErrors({ _global: "Something went wrong. Please try again." });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (success) return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-24 text-center">
      <div className="text-6xl mb-6">✅</div>
      <h1 className="font-display text-5xl tracking-wider mb-4">MESSAGE SENT</h1>
      <p className="text-white/60 mb-8">
        We've received your inquiry and will get back to you as soon as possible.
      </p>
      <Link to="/parts" className="inline-block bg-brand-600 hover:bg-brand-500 text-white font-semibold px-8 py-4 rounded-xl transition-colors">
        Browse Parts
      </Link>
    </main>
  );

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10">
        <h1 className="font-display text-5xl tracking-wider mb-2">GET IN TOUCH</h1>
        <p className="text-white/50">Parts requests, repair inquiries, or general questions — we're here to help.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {errors._global && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3">
            {errors._global}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Your Name" error={errors.customerName}>
            <input
              type="text" value={form.customerName} onChange={set("customerName")}
              placeholder="John Smith"
              className={inputCls(errors.customerName)}
            />
          </Field>
          <Field label="Email Address" error={errors.customerEmail}>
            <input
              type="email" value={form.customerEmail} onChange={set("customerEmail")}
              placeholder="john@example.com"
              className={inputCls(errors.customerEmail)}
            />
          </Field>
        </div>

        <Field label="Inquiry Type" error={errors.type}>
          <select value={form.type} onChange={set("type")} className={inputCls(errors.type)}>
            {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </Field>

        <Field label="Subject" error={errors.subject}>
          <input
            type="text" value={form.subject} onChange={set("subject")}
            placeholder="What's this about?"
            className={inputCls(errors.subject)}
          />
        </Field>

        <Field label="Message" error={errors.message}>
          <textarea
            value={form.message} onChange={set("message")}
            rows={6}
            placeholder="Describe your inquiry in detail..."
            className={inputCls(errors.message) + " resize-none"}
          />
        </Field>

        {form.partId && (
          <p className="text-xs text-white/40">
            Referencing part ID: <span className="font-mono text-brand-500">{form.partId}</span>
            <button type="button" onClick={() => setForm(f => ({ ...f, partId: "" }))} className="ml-2 text-white/30 hover:text-white">×</button>
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl transition-all hover:shadow-lg hover:shadow-brand-600/30"
        >
          {submitting ? "Sending..." : "Send Inquiry"}
        </button>
      </form>
    </main>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-white/70 mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}

function inputCls(error) {
  return `w-full bg-dark-700 border ${error ? "border-red-500/50" : "border-white/10"} rounded-lg px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-brand-500 transition-colors`;
}

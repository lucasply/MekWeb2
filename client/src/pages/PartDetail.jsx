import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../lib/api";

export default function PartDetail() {
  const { id } = useParams();
  const [part, setPart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api.get(`/parts/${id}`)
      .then(r => setPart(r.data))
      .catch(err => { if (err.response?.status === 404) setNotFound(true); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (notFound) return (
    <div className="text-center py-32">
      <p className="font-display text-5xl tracking-wider mb-4">PART NOT FOUND</p>
      <Link to="/parts" className="text-brand-500 hover:text-brand-400">← Back to catalog</Link>
    </div>
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <Link to="/parts" className="text-sm text-white/40 hover:text-white transition-colors mb-8 inline-block">
        ← Back to catalog
      </Link>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* Image */}
        <div className="aspect-video lg:aspect-square bg-dark-700 rounded-2xl overflow-hidden border border-white/5">
          {part.imageUrl ? (
            <img src={part.imageUrl} alt={part.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg className="w-24 h-24 text-white/10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <p className="text-brand-500 text-sm font-semibold tracking-wider uppercase mb-2">
            {part.carMake} {part.carModel}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl tracking-wider mb-4">{part.name.toUpperCase()}</h1>

          {part.description && (
            <p className="text-white/60 leading-relaxed mb-8">{part.description}</p>
          )}

          <div className="grid grid-cols-2 gap-4 mb-8">
            {[
              { label: "SKU", value: part.sku },
              { label: "Years", value: `${part.yearFrom}–${part.yearTo ?? "present"}` },
              { label: "Stock", value: part.stock > 0 ? `${part.stock} available` : "Out of stock", color: part.stock > 0 ? "text-green-400" : "text-red-400" },
              { label: "Make / Model", value: `${part.carMake} ${part.carModel}` },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-dark-700 rounded-xl p-4 border border-white/5">
                <p className="text-xs text-white/40 mb-1">{label}</p>
                <p className={`font-semibold ${color || "text-white"}`}>{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-auto">
            <p className="text-4xl font-bold text-white mb-6">${Number(part.price).toFixed(2)}</p>
            <Link
              to={`/contact?partId=${part.id}&subject=Part Request: ${encodeURIComponent(part.name)}`}
              className="block w-full text-center bg-brand-600 hover:bg-brand-500 text-white font-semibold py-4 rounded-xl transition-all hover:shadow-lg hover:shadow-brand-600/30"
            >
              Inquire About This Part
            </Link>
            <p className="text-xs text-white/30 text-center mt-3">
              Contact us to place an order or ask about availability
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

import { Link } from "react-router-dom";

export default function PartCard({ part }) {
  return (
    <Link
      to={`/parts/${part.id}`}
      className="group bg-dark-700 border border-white/5 rounded-xl overflow-hidden hover:border-brand-500/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-brand-500/10 flex flex-col"
    >
      <div className="aspect-video bg-dark-600 relative overflow-hidden">
        {part.imageUrl ? (
          <img src={part.imageUrl} alt={part.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-12 h-12 text-white/10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
        )}
        {part.stock === 0 && (
          <div className="absolute inset-0 bg-dark-900/70 flex items-center justify-center">
            <span className="text-xs font-medium text-white/60 border border-white/20 rounded px-2 py-0.5">Out of Stock</span>
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-brand-500 font-medium mb-1">{part.carMake} {part.carModel}</p>
        <h3 className="font-semibold text-white group-hover:text-brand-400 transition-colors line-clamp-2 flex-1">{part.name}</h3>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold text-white">${Number(part.price).toFixed(2)}</span>
          <span className="text-xs text-white/40">SKU: {part.sku}</span>
        </div>
        <div className="mt-2 text-xs text-white/40">
          {part.yearFrom}–{part.yearTo ?? "present"}
          {part.stock > 0 && <span className="ml-2 text-green-400">In stock: {part.stock}</span>}
        </div>
      </div>
    </Link>
  );
}

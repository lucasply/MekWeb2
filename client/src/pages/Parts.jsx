import { useState, useEffect, useCallback } from "react";
import api from "../lib/api";
import PartCard from "../components/PartCard";

export default function Parts() {
  const [parts, setParts] = useState([]);
  const [makes, setMakes] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [make, setMake] = useState("");
  const [year, setYear] = useState("");
  const [page, setPage] = useState(1);

  const fetchParts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (search) params.search = search;
      if (make) params.make = make;
      if (year) params.year = year;
      const { data } = await api.get("/parts", { params });
      setParts(data.parts);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, make, year, page]);

  useEffect(() => {
    api.get("/parts/makes").then(r => setMakes(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchParts, 300);
    return () => clearTimeout(timer);
  }, [fetchParts]);

  const handleSearch = (e) => { setSearch(e.target.value); setPage(1); };
  const handleMake = (e) => { setMake(e.target.value); setPage(1); };
  const handleYear = (e) => { setYear(e.target.value); setPage(1); };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10">
        <h1 className="font-display text-5xl tracking-wider mb-2">PARTS CATALOG</h1>
        <p className="text-white/50">{total} parts available</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8">
        <input
          type="text"
          placeholder="Search parts, SKU..."
          value={search}
          onChange={handleSearch}
          className="bg-dark-700 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-brand-500 flex-1 min-w-[200px]"
        />
        <select
          value={make}
          onChange={handleMake}
          className="bg-dark-700 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
        >
          <option value="">All Makes</option>
          {makes.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <input
          type="number"
          placeholder="Year"
          value={year}
          onChange={handleYear}
          min="1900"
          max="2027"
          className="bg-dark-700 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-brand-500 w-28"
        />
        {(search || make || year) && (
          <button
            onClick={() => { setSearch(""); setMake(""); setYear(""); setPage(1); }}
            className="text-sm text-white/50 hover:text-white transition-colors px-3"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-dark-700 rounded-xl aspect-[3/4] animate-pulse" />
          ))}
        </div>
      ) : parts.length === 0 ? (
        <div className="text-center py-24 text-white/30">
          <p className="text-5xl mb-4">🔩</p>
          <p className="font-display text-3xl tracking-wider">NO PARTS FOUND</p>
          <p className="mt-2 text-sm">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {parts.map(p => <PartCard key={p.id} part={p} />)}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-12">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-lg bg-dark-700 border border-white/10 text-sm disabled:opacity-30 hover:border-brand-500 transition-colors"
          >
            ← Prev
          </button>
          <span className="text-sm text-white/50 px-4">Page {page} of {pages}</span>
          <button
            onClick={() => setPage(p => Math.min(pages, p + 1))}
            disabled={page === pages}
            className="px-4 py-2 rounded-lg bg-dark-700 border border-white/10 text-sm disabled:opacity-30 hover:border-brand-500 transition-colors"
          >
            Next →
          </button>
        </div>
      )}
    </main>
  );
}

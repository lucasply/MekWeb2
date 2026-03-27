import { Link } from "react-router-dom";

const perks = [
  {
    icon: "🏢",
    title: "Business-First Service",
    desc: "Dedicated handling for companies managing multiple vehicles. We prioritize fleet jobs and keep your operations moving.",
  },
  {
    icon: "🔩",
    title: "Bulk Parts Quotes",
    desc: "Need the same part across a dozen vehicles? Request a bulk quote and get competitive pricing for your whole fleet.",
  },
  {
    icon: "🛠️",
    title: "Multi-Vehicle Repairs",
    desc: "Submit repair requests for every vehicle in one form. Our team reviews each one and comes back with a full plan.",
  },
  {
    icon: "📋",
    title: "Consolidated Tracking",
    desc: "Your fleet inquiry is logged and tracked in our system so nothing slips through the cracks.",
  },
];

const steps = [
  { n: "01", title: "Submit Your Fleet", desc: "Fill out the fleet form with your company info, vehicle details, and what you need." },
  { n: "02", title: "We Review & Quote", desc: "Our team reviews your request, sources parts if needed, and sends back a full quote." },
  { n: "03", title: "We Get to Work", desc: "Once approved, we schedule the repairs or fulfill the parts order for your whole fleet." },
];

export default function Fleet() {
  return (
    <main>
      {/* Hero */}
      <section className="relative min-h-[70vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:48px_48px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-dark-900" />
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[500px] h-[500px] bg-brand-600/10 rounded-full blur-[100px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24">
          <div className="max-w-2xl">
            <span className="inline-block bg-brand-500/15 border border-brand-500/30 text-brand-400 text-xs font-semibold tracking-[0.15em] uppercase px-3 py-1.5 rounded-full mb-6">
              Fleet Program
            </span>
            <h1 className="font-display text-7xl sm:text-8xl leading-none tracking-wider mb-6">
              KEEP YOUR
              <br />
              FLEET
              <br />
              <span className="text-gradient">ROLLING.</span>
            </h1>
            <p className="text-lg text-white/60 leading-relaxed mb-10 max-w-lg">
              Built for businesses. Whether you're running a delivery company, a trade fleet, or a 
              rental operation — we handle your parts and repairs at scale.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/fleet/request"
                className="bg-brand-600 hover:bg-brand-500 text-white font-semibold px-8 py-4 rounded-xl transition-all hover:shadow-lg hover:shadow-brand-600/30 hover:-translate-y-0.5"
              >
                Submit Fleet Request
              </Link>
              <a
                href="#how-it-works"
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold px-8 py-4 rounded-xl transition-all"
              >
                How It Works
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="py-24 bg-dark-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-5xl tracking-wider mb-4">FLEET BENEFITS</h2>
            <p className="text-white/50 max-w-md mx-auto">Everything you need to keep a business fleet maintained, in one place.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {perks.map((p) => (
              <div key={p.title} className="bg-dark-700 border border-white/5 rounded-2xl p-6 hover:border-brand-500/20 transition-colors">
                <div className="text-4xl mb-4">{p.icon}</div>
                <h3 className="font-semibold text-white mb-2">{p.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-5xl tracking-wider mb-4">HOW IT WORKS</h2>
            <p className="text-white/50 max-w-md mx-auto">Simple process, no account needed.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <div key={s.n} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-brand-500/30 to-transparent -translate-x-8" />
                )}
                <div className="font-display text-6xl text-brand-500/20 mb-4 tracking-wider">{s.n}</div>
                <h3 className="font-semibold text-white text-lg mb-2">{s.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-dark-800">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="font-display text-5xl tracking-wider mb-4">READY TO GET STARTED?</h2>
          <p className="text-white/50 mb-8">
            Fill out our fleet request form with your vehicles and what you need. 
            No account required — just your company details and we'll take it from there.
          </p>
          <Link
            to="/fleet/request"
            className="inline-block bg-brand-600 hover:bg-brand-500 text-white font-semibold px-10 py-4 rounded-xl transition-all hover:shadow-lg hover:shadow-brand-600/30"
          >
            Submit Fleet Request →
          </Link>
        </div>
      </section>
    </main>
  );
}

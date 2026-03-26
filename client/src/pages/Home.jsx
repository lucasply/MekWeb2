import { Link } from "react-router-dom";

const features = [
  { icon: "🔧", title: "Quality Parts", desc: "OEM and aftermarket parts for all major makes and models." },
  { icon: "🚗", title: "All Makes & Models", desc: "From daily drivers to classic builds, we have what you need." },
  { icon: "📦", title: "Fast Fulfillment", desc: "In-stock parts ready to ship or available for pickup." },
  { icon: "🛠️", title: "Repair Services", desc: "Submit a repair inquiry and our team will get back to you." },
];

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-dark-900" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-600/10 rounded-full blur-[120px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24">
          <div className="max-w-3xl">
            <p className="text-brand-500 text-sm font-semibold tracking-[0.2em] uppercase mb-4">
              Auto Parts &amp; Repair
            </p>
            <h1 className="font-display text-7xl sm:text-9xl leading-none tracking-wider mb-6">
              BUILT FOR
              <br />
              <span className="text-gradient">THE ROAD.</span>
            </h1>
            <p className="text-lg text-white/60 max-w-lg mb-10 leading-relaxed">
              Premium auto parts sourced for quality and durability. Browse our catalog, 
              request specific parts, or book a repair — all in one place.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/parts"
                className="bg-brand-600 hover:bg-brand-500 text-white font-semibold px-8 py-4 rounded-xl transition-all hover:shadow-lg hover:shadow-brand-600/30 hover:-translate-y-0.5"
              >
                Browse Parts
              </Link>
              <Link
                to="/contact"
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold px-8 py-4 rounded-xl transition-all"
              >
                Request a Repair
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-dark-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="font-display text-5xl tracking-wider text-center mb-4">WHY CHOOSE US</h2>
          <p className="text-white/50 text-center mb-16 max-w-md mx-auto">
            Decades of experience in the auto parts industry, delivered online.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-dark-700 border border-white/5 rounded-2xl p-6 hover:border-brand-500/30 transition-colors">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-br from-brand-900/40 to-dark-700 border border-brand-500/20 rounded-3xl p-12 text-center">
            <h2 className="font-display text-5xl tracking-wider mb-4">CAN'T FIND YOUR PART?</h2>
            <p className="text-white/60 mb-8 max-w-md mx-auto">
              Send us a message and we'll source it for you. We handle part requests and custom orders.
            </p>
            <Link
              to="/contact"
              className="inline-block bg-brand-600 hover:bg-brand-500 text-white font-semibold px-10 py-4 rounded-xl transition-all hover:shadow-lg hover:shadow-brand-600/30"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

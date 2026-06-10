import { Link } from "react-router-dom";

export default function Landing() {
    return (
        <div className="min-h-screen bg-paper text-ink page-enter" data-testid="landing-page">
            {/* Top Bar */}
            <header className="sticky top-0 z-30 bg-paper/85 backdrop-blur border-b border-line">
                <div className="max-w-[1240px] mx-auto px-8 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2" data-testid="landing-logo">
                        <span className="w-2 h-2 rounded-full bg-gold inline-block" />
                        <span className="font-display text-xl tracking-tight">Brochure</span>
                    </Link>
                    <nav className="hidden md:flex items-center gap-10 text-sm text-muted">
                        <a href="#how" className="hover:text-ink transition">How it works</a>
                        <a href="#why" className="hover:text-ink transition">Why</a>
                        <a href="#features" className="hover:text-ink transition">Features</a>
                    </nav>
                    <Link to="/app" className="btn-primary text-sm" data-testid="landing-start-cta">
                        Start Free
                    </Link>
                </div>
            </header>

            {/* Hero */}
            <section className="max-w-[1240px] mx-auto px-8 pt-20 md:pt-28 pb-24 grid md:grid-cols-12 gap-12 items-center">
                <div className="md:col-span-7">
                    <div className="caption mb-6">Made for Indian brokers</div>
                    <h1 className="font-display text-5xl md:text-6xl leading-[1.05] tracking-tight">
                        Look like the broker<br />you actually are.
                    </h1>
                    <p className="mt-6 text-lg text-muted max-w-xl leading-relaxed">
                        Turn property photos and notes into a polished, branded PDF brochure in under five minutes.
                        No design skills. No templates to fight.
                    </p>
                    <div className="mt-10 flex flex-wrap items-center gap-4">
                        <Link to="/app" className="btn-primary" data-testid="hero-create-cta">
                            Create your first PDF
                        </Link>
                        <a href="#how" className="btn-ghost">See how it works →</a>
                    </div>
                    <div className="mt-12 flex items-center gap-3 text-sm text-muted">
                        <div className="flex -space-x-2">
                            {[0,1,2,3].map(i => (
                                <span key={i} className="w-7 h-7 rounded-full border-2 border-paper" style={{background: ['#C9A876','#8B6F47','#6B7C5A','#A4513B'][i]}} />
                            ))}
                        </div>
                        <span>Quietly trusted by brokers in Pune, Mumbai &amp; Nashik.</span>
                    </div>
                </div>

                {/* Mockup */}
                <div className="md:col-span-5">
                    <div className="relative">
                        <div className="absolute inset-0 -translate-x-2 translate-y-2 bg-cream rounded-xl" />
                        <div className="relative surface aspect-[3/4] rounded-xl overflow-hidden shadow-elevated">
                            <div
                                className="h-3/5"
                                style={{
                                    backgroundImage:
                                        "url(https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&auto=format&fit=crop)",
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                }}
                            />
                            <div className="p-7">
                                <div className="caption text-gold">For Sale · Villa</div>
                                <h3 className="font-display text-3xl mt-2 leading-tight">A quiet home in Koregaon Park.</h3>
                                <p className="text-sm text-muted mt-1 italic font-display">Pune, Maharashtra</p>
                                <div className="font-display text-2xl text-gold mt-3 font-semibold">₹3.8 Cr</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Problem section */}
            <section id="why" className="bg-cream py-24">
                <div className="max-w-[1240px] mx-auto px-8">
                    <div className="max-w-2xl">
                        <div className="caption mb-4">The problem</div>
                        <h2 className="font-display text-4xl md:text-5xl leading-tight">Stop sending WhatsApp screenshots.</h2>
                        <p className="mt-6 text-muted text-lg leading-relaxed">
                            The difference between getting calls back and being ignored is rarely the property.
                            It's how you present it.
                        </p>
                    </div>
                </div>
            </section>

            {/* How */}
            <section id="how" className="py-24">
                <div className="max-w-[1240px] mx-auto px-8">
                    <div className="caption mb-4">How it works</div>
                    <h2 className="font-display text-4xl md:text-5xl mb-16">Three steps. About five minutes.</h2>

                    <div className="grid md:grid-cols-3 gap-10">
                        {[
                            { n: "01", t: "Set up your brand", d: "Add your logo, choose two colours, fill your contact details. Done once, forever." },
                            { n: "02", t: "Upload property details", d: "Photos, basics, a few lines about the home. Optional: let AI polish your words." },
                            { n: "03", t: "Generate a polished PDF", d: "Six pages. Watermarked photos. Your branding. Ready to share." },
                        ].map((s) => (
                            <div key={s.n} className="surface p-8 hover:shadow-card transition" data-testid={`how-step-${s.n}`}>
                                <div className="font-display text-5xl text-gold">{s.n}</div>
                                <h3 className="font-display text-2xl mt-4">{s.t}</h3>
                                <p className="mt-3 text-muted leading-relaxed">{s.d}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section id="features" className="bg-cream py-24">
                <div className="max-w-[1240px] mx-auto px-8">
                    <div className="caption mb-4">What's inside</div>
                    <h2 className="font-display text-4xl md:text-5xl mb-16">Built for how brokers actually work.</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            ["Five cover styles", "Quiet, Bold, Editorial, Architect, Heritage. Pick what fits the property."],
                            ["AI-polished descriptions", "Claude Sonnet 4.5 rewrites your notes into editorial-grade copy."],
                            ["Auto-compressed photos", "Up to fifteen images per listing, optimised for fast PDF rendering."],
                            ["Branded by you", "Your logo, colours, RERA, and contact on every brochure."],
                            ["Nearby amenities", "Add schools, hospitals, transit by hand — auto-fill coming soon."],
                            ["No exact address", "By design. Privacy of the asset is preserved."],
                        ].map(([t, d]) => (
                            <div key={t} className="bg-paper p-7 border border-line rounded-lg hover:border-goldSoft transition">
                                <h3 className="font-display text-xl">{t}</h3>
                                <p className="text-sm text-muted mt-2 leading-relaxed">{d}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-28 text-center">
                <div className="max-w-2xl mx-auto px-8">
                    <h2 className="font-display text-4xl md:text-5xl leading-tight">Ready to look professional?</h2>
                    <p className="mt-5 text-muted text-lg">No login needed for now. Just start.</p>
                    <Link to="/app" className="btn-primary inline-block mt-10" data-testid="cta-final">
                        Create your first PDF
                    </Link>
                </div>
            </section>

            <footer className="border-t border-line py-10">
                <div className="max-w-[1240px] mx-auto px-8 flex justify-between text-sm text-muted">
                    <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                        <span className="font-display text-lg text-ink">Brochure</span>
                    </div>
                    <div>Made in India · © 2026</div>
                </div>
            </footer>
        </div>
    );
}

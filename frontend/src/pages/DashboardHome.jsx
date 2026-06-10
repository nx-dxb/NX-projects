import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { FilePlus2, Palette } from "lucide-react";

export default function DashboardHome() {
    const [listings, setListings] = useState([]);
    const [brand, setBrand] = useState(null);

    useEffect(() => {
        api.get("/listings").then((r) => setListings(r.data)).catch(() => {});
        api.get("/brand").then((r) => setBrand(r.data)).catch(() => {});
    }, []);

    const greeting = (() => {
        const h = new Date().getHours();
        return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    })();

    return (
        <div data-testid="dashboard-home">
            <div className="caption mb-3">Today</div>
            <h1 className="font-display text-4xl mb-2">
                {greeting}{brand?.broker_name ? `, ${brand.broker_name.split(" ")[0]}` : ""}.
            </h1>
            <p className="text-muted">
                {listings.length === 0
                    ? "Let's make your first brochure."
                    : `You have ${listings.length} ${listings.length === 1 ? "brochure" : "brochures"} so far.`}
            </p>

            {/* Big CTA card */}
            <div className="mt-10 surface p-10 flex items-center justify-between gap-6">
                <div>
                    <div className="caption mb-2">Create</div>
                    <h2 className="font-display text-3xl">A new property brochure.</h2>
                    <p className="text-muted mt-2">Eight short steps. Roughly five minutes.</p>
                </div>
                <Link to="/app/new" className="btn-primary flex items-center gap-2" data-testid="home-start-cta">
                    <FilePlus2 size={16} /> Start
                </Link>
            </div>

            {/* Brand prompt */}
            {(!brand || !brand.agency_name) && (
                <div className="mt-6 bg-cream border border-line rounded-lg p-6 flex items-center justify-between" data-testid="brand-setup-card">
                    <div>
                        <div className="caption mb-1">Tip</div>
                        <div className="font-display text-xl">Set up your brand first.</div>
                        <p className="text-sm text-muted mt-1">It appears on every PDF you generate.</p>
                    </div>
                    <Link to="/app/brand" className="btn-secondary flex items-center gap-2">
                        <Palette size={14} /> Set up brand
                    </Link>
                </div>
            )}

            {/* Recent */}
            <div className="mt-14">
                <div className="flex items-baseline justify-between mb-6">
                    <h3 className="font-display text-2xl">Recent</h3>
                    <Link to="/app/pdfs" className="text-sm text-muted hover:text-ink transition">View all →</Link>
                </div>
                {listings.length === 0 ? (
                    <div className="surface p-12 text-center" data-testid="empty-state">
                        <div className="caption mb-3">No brochures yet</div>
                        <p className="font-display text-2xl">Your first one will live here.</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-5">
                        {listings.slice(0, 6).map((l) => (
                            <Link
                                key={l.id}
                                to={`/app/new/${l.id}`}
                                className="surface p-5 hover:shadow-card hover:border-goldSoft transition block"
                                data-testid={`listing-card-${l.id}`}
                            >
                                <div className="aspect-[4/3] bg-cream rounded-md mb-3 overflow-hidden">
                                    {l.photos?.[0]?.url && (
                                        <img
                                            src={`${process.env.REACT_APP_BACKEND_URL}${l.photos[0].url}`}
                                            alt=""
                                            className="w-full h-full object-cover"
                                        />
                                    )}
                                </div>
                                <div className="caption mb-1">{l.listing_type === "sale" ? "For Sale" : "For Rent"} · {l.property_type}</div>
                                <div className="font-display text-lg leading-tight">{l.property_name || "Untitled"}</div>
                                <div className="text-xs text-muted mt-1">{l.status === "generated" ? "Generated" : "Draft"}</div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

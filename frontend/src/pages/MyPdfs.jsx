import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Download, Trash2, ExternalLink } from "lucide-react";

export default function MyPdfs() {
    const [listings, setListings] = useState([]);
    const [filter, setFilter] = useState("all");

    const load = () => api.get("/listings").then((r) => setListings(r.data));

    useEffect(() => { load(); }, []);

    const remove = async (id) => {
        if (!window.confirm("Delete this brochure? This cannot be undone.")) return;
        await api.delete(`/listings/${id}`);
        load();
    };

    const filtered = listings.filter((l) => filter === "all" || l.listing_type === filter);

    return (
        <div data-testid="my-pdfs-page">
            <div className="caption mb-3">Library</div>
            <h1 className="font-display text-4xl mb-2">My PDFs.</h1>
            <p className="text-muted mb-8">{listings.length} {listings.length === 1 ? "brochure" : "brochures"} in total.</p>

            <div className="flex gap-2 mb-8">
                {["all","sale","rent"].map(f => (
                    <button key={f} onClick={() => setFilter(f)}
                            data-testid={`pdf-filter-${f}`}
                            className={`px-4 py-1.5 rounded-pill text-sm border transition ${filter === f ? "bg-ink text-paper border-ink" : "bg-paper text-muted border-line hover:border-goldSoft"}`}>
                        {f === "all" ? "All" : f === "sale" ? "For Sale" : "For Rent"}
                    </button>
                ))}
            </div>

            {filtered.length === 0 ? (
                <div className="surface p-12 text-center">
                    <p className="font-display text-2xl">Nothing here yet.</p>
                    <Link to="/app/new" className="btn-primary inline-block mt-6">Create your first PDF</Link>
                </div>
            ) : (
                <div className="grid md:grid-cols-3 gap-5">
                    {filtered.map((l) => (
                        <div key={l.id} className="surface p-5 hover:shadow-card transition" data-testid={`pdf-card-${l.id}`}>
                            <Link to={`/app/new/${l.id}`} className="block">
                                <div className="aspect-[4/3] bg-cream rounded-md mb-3 overflow-hidden">
                                    {l.photos?.[0]?.url && (
                                        <img src={`${process.env.REACT_APP_BACKEND_URL}${l.photos[0].url}`}
                                             className="w-full h-full object-cover" alt="" />
                                    )}
                                </div>
                                <div className="caption mb-1">{l.listing_type === "sale" ? "For Sale" : "For Rent"} · {l.property_type}</div>
                                <div className="font-display text-lg leading-tight">{l.property_name || "Untitled"}</div>
                                <div className="text-xs text-muted mt-1">{l.status === "generated" ? "Generated" : "Draft"} · {new Date(l.created_at).toLocaleDateString()}</div>
                            </Link>
                            <div className="flex gap-2 mt-4 pt-4 border-t border-line">
                                {l.pdf_url && (
                                    <a href={`${process.env.REACT_APP_BACKEND_URL}${l.pdf_url}`} target="_blank" rel="noreferrer"
                                       className="btn-ghost text-xs flex items-center gap-1" data-testid={`pdf-download-${l.id}`}>
                                        <Download size={13} /> PDF
                                    </a>
                                )}
                                <Link to={`/app/new/${l.id}`} className="btn-ghost text-xs flex items-center gap-1">
                                    <ExternalLink size={13} /> Edit
                                </Link>
                                <button onClick={() => remove(l.id)} className="btn-ghost text-xs flex items-center gap-1 text-rose ml-auto"
                                        data-testid={`pdf-delete-${l.id}`}>
                                    <Trash2 size={13} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

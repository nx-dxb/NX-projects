import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api, BACKEND_URL } from "../lib/api";
import { ChevronLeft, ChevronRight, Upload, X, Star, Loader2, Sparkles, Download } from "lucide-react";

const STEPS = [
    "Type", "Property", "Details", "Description",
    "Photos", "Cover", "Nearby", "Preview",
];

const COVER_STYLES = [
    { id: "quiet",     name: "Quiet",     desc: "Restrained, editorial." },
    { id: "bold",      name: "Bold",      desc: "Large display title." },
    { id: "editorial", name: "Editorial", desc: "Full-bleed photo, overlay caption." },
    { id: "architect", name: "Architect", desc: "Ink background, gold accents." },
    { id: "heritage",  name: "Heritage",  desc: "Centered, classical." },
];

const TONES = [
    { id: "refined",    label: "Refined" },
    { id: "warm",       label: "Warm" },
    { id: "modern",     label: "Modern" },
    { id: "investment", label: "Investment" },
    { id: "heritage",   label: "Heritage" },
];

const AMENITIES = ["PMC Water","Borewell","Power Backup","Solar","Lift","Gym","Clubhouse","Pool","Garden","Security"];

export default function NewPdf() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [listing, setListing] = useState(null);
    const [saving, setSaving] = useState(false);
    const [generating, setGenerating] = useState(false);

    // Load or create listing
    useEffect(() => {
        if (id) {
            api.get(`/listings/${id}`).then(r => setListing(r.data));
        } else {
            api.post("/listings").then(r => {
                setListing(r.data);
                navigate(`/app/new/${r.data.id}`, { replace: true });
            });
        }
    }, [id, navigate]);

    const patch = useCallback(async (changes) => {
        if (!listing) return;
        setListing(l => ({ ...l, ...changes }));
        setSaving(true);
        try {
            const { data } = await api.patch(`/listings/${listing.id}`, changes);
            setListing(data);
        } finally {
            setTimeout(() => setSaving(false), 200);
        }
    }, [listing]);

    if (!listing) return <div className="text-muted">Loading…</div>;

    const next = () => setStep(s => Math.min(s + 1, STEPS.length - 1));
    const back = () => setStep(s => Math.max(s - 1, 0));

    const generate = async () => {
        setGenerating(true);
        try {
            const { data } = await api.post(`/listings/${listing.id}/generate`);
            setListing(l => ({ ...l, pdf_url: data.pdf_url, status: "generated" }));
        } catch (e) {
            alert("Generation failed. " + (e?.response?.data?.detail || ""));
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className="-mx-10 -mt-10 min-h-[calc(100vh-4rem)] flex flex-col" data-testid="wizard-page">
            {/* Progress bar */}
            <div className="bg-paper border-b border-line px-10 py-5 sticky top-0 z-10">
                <div className="flex items-center gap-2 max-w-5xl mx-auto">
                    {STEPS.map((s, i) => (
                        <div key={s} className="flex items-center gap-2 flex-1">
                            <button
                                onClick={() => i <= step && setStep(i)}
                                disabled={i > step}
                                data-testid={`step-${i}`}
                                className={`flex items-center gap-2 group ${i > step ? "cursor-not-allowed" : ""}`}
                            >
                                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-medium border transition
                                    ${i < step ? "bg-gold text-ivory border-gold" :
                                      i === step ? "bg-ink text-paper border-ink" :
                                      "bg-paper text-muted border-line"}`}>
                                    {i + 1}
                                </span>
                                <span className={`text-xs hidden md:inline ${i === step ? "text-ink font-medium" : "text-muted"}`}>{s}</span>
                            </button>
                            {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? "bg-gold" : "bg-line"}`} />}
                        </div>
                    ))}
                </div>
                <div className="text-right max-w-5xl mx-auto mt-2 caption text-[9px]">
                    {saving ? "Saving…" : "Saved"}
                </div>
            </div>

            {/* Body */}
            <div className="flex-1 max-w-3xl mx-auto w-full px-10 py-12">
                {step === 0 && <Step1 listing={listing} patch={patch} />}
                {step === 1 && <Step2 listing={listing} patch={patch} />}
                {step === 2 && <Step3 listing={listing} patch={patch} />}
                {step === 3 && <Step4 listing={listing} patch={patch} />}
                {step === 4 && <Step5 listing={listing} patch={patch} />}
                {step === 5 && <Step6 listing={listing} patch={patch} />}
                {step === 6 && <Step7 listing={listing} patch={patch} />}
                {step === 7 && <Step8 listing={listing} generate={generate} generating={generating} />}
            </div>

            {/* Sticky footer */}
            <div className="border-t border-line bg-paper px-10 py-4 sticky bottom-0 z-10">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
                    <button onClick={back} disabled={step === 0} className="btn-ghost flex items-center gap-1" data-testid="wizard-back">
                        <ChevronLeft size={16} /> Back
                    </button>
                    {step < STEPS.length - 1 ? (
                        <button onClick={next} className="btn-primary flex items-center gap-1" data-testid="wizard-next">
                            Continue <ChevronRight size={16} />
                        </button>
                    ) : (
                        <button onClick={generate} disabled={generating} className="btn-primary flex items-center gap-2" data-testid="wizard-generate">
                            {generating ? <><Loader2 size={16} className="animate-spin" /> Generating…</> : <>Generate PDF</>}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ---------------- Steps ---------------- */

function StepHeader({ caption, title, desc }) {
    return (
        <div className="mb-10">
            <div className="caption mb-3">{caption}</div>
            <h1 className="font-display text-4xl mb-3">{title}</h1>
            {desc && <p className="text-muted">{desc}</p>}
        </div>
    );
}

function Choice({ active, onClick, title, sub, testId }) {
    return (
        <button onClick={onClick} data-testid={testId}
                className={`text-left surface p-6 transition hover:shadow-card hover:border-goldSoft
                    ${active ? "border-gold ring-1 ring-gold bg-cream" : ""}`}>
            <div className="font-display text-2xl">{title}</div>
            {sub && <div className="text-sm text-muted mt-1">{sub}</div>}
        </button>
    );
}

function Step1({ listing, patch }) {
    return (
        <div>
            <StepHeader caption="Step 1 of 8" title="What is this listing?" desc="Sale or rent — pick one." />
            <div className="grid grid-cols-2 gap-4">
                <Choice testId="listing-sale" active={listing.listing_type === "sale"} onClick={() => patch({ listing_type: "sale" })} title="For Sale" sub="Outright purchase" />
                <Choice testId="listing-rent" active={listing.listing_type === "rent"} onClick={() => patch({ listing_type: "rent" })} title="For Rent" sub="Monthly tenancy" />
            </div>
        </div>
    );
}

function Step2({ listing, patch }) {
    return (
        <div>
            <StepHeader caption="Step 2 of 8" title="Property type" desc="Most listings are one of these." />
            <div className="grid grid-cols-3 gap-4">
                <Choice testId="prop-apartment" active={listing.property_type === "apartment"} onClick={() => patch({ property_type: "apartment" })} title="Apartment" sub="Flat / unit" />
                <Choice testId="prop-villa" active={listing.property_type === "villa"} onClick={() => patch({ property_type: "villa" })} title="Villa" sub="Bungalow / row" />
                <Choice testId="prop-plot" active={listing.property_type === "plot"} onClick={() => patch({ property_type: "plot" })} title="Plot" sub="Land / NA" />
            </div>
        </div>
    );
}

function Step3({ listing, patch }) {
    const d = listing.details || {};
    const setD = (key, val) => patch({ details: { ...d, [key]: val } });
    const toggleAmenity = (a) => {
        const cur = d.amenities || [];
        setD("amenities", cur.includes(a) ? cur.filter(x => x !== a) : [...cur, a]);
    };
    return (
        <div>
            <StepHeader caption="Step 3 of 8" title="Property details" desc="Fill what's relevant. Skip the rest." />
            <div className="space-y-5">
                <div>
                    <label className="field-label">Property name</label>
                    <input className="field" value={listing.property_name} placeholder="e.g. A quiet home in Koregaon Park"
                           onChange={(e) => patch({ property_name: e.target.value })} data-testid="field-property-name" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div><label className="field-label">Locality / Area</label>
                        <input className="field" value={d.locality || ""} onChange={(e) => setD("locality", e.target.value)} data-testid="field-locality" /></div>
                    <div><label className="field-label">Price</label>
                        <input className="field" value={d.price || ""} placeholder="₹2.4 Cr" onChange={(e) => setD("price", e.target.value)} data-testid="field-price" /></div>
                </div>
                {listing.property_type !== "plot" && (
                    <div className="grid grid-cols-4 gap-4">
                        {["bedrooms","bathrooms","balconies","car_parks"].map(k => (
                            <div key={k}>
                                <label className="field-label">{k.replace("_"," ")}</label>
                                <input type="number" min="0" className="field" value={d[k] || 0}
                                       onChange={(e) => setD(k, parseInt(e.target.value || "0"))} data-testid={`field-${k}`} />
                            </div>
                        ))}
                    </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                    <div><label className="field-label">Built-up area</label>
                        <input className="field" value={d.built_up_area || ""} placeholder="1850 sq.ft" onChange={(e) => setD("built_up_area", e.target.value)} /></div>
                    <div><label className="field-label">Facing</label>
                        <input className="field" value={d.facing || ""} placeholder="East / North-East" onChange={(e) => setD("facing", e.target.value)} /></div>
                </div>
                {listing.property_type === "apartment" && (
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="field-label">Floor</label>
                            <input className="field" value={d.floor || ""} placeholder="5th of 12" onChange={(e) => setD("floor", e.target.value)} /></div>
                        <div><label className="field-label">Age of property</label>
                            <input className="field" value={d.age || ""} placeholder="2 years" onChange={(e) => setD("age", e.target.value)} /></div>
                    </div>
                )}
                <div>
                    <label className="field-label">Amenities</label>
                    <div className="flex flex-wrap gap-2">
                        {AMENITIES.map(a => (
                            <button key={a} onClick={() => toggleAmenity(a)}
                                    className={`px-3 py-1.5 rounded-pill text-sm border transition
                                    ${(d.amenities || []).includes(a) ? "bg-ink text-paper border-ink" : "bg-paper text-muted border-line hover:border-goldSoft"}`}>
                                {a}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function Step4({ listing, patch }) {
    const [polishing, setPolishing] = useState(false);
    const [err, setErr] = useState("");
    const polish = async () => {
        if (!listing.description_raw?.trim()) { setErr("Write a few lines first."); return; }
        setErr(""); setPolishing(true);
        try {
            const { data } = await api.post("/ai/polish", {
                text: listing.description_raw,
                tone: listing.tone || "refined",
                property_name: listing.property_name,
                locality: listing.details?.locality || "",
            });
            await patch({ description_polished: data.polished });
        } catch (e) {
            setErr(e?.response?.data?.detail || "Polish failed.");
        } finally {
            setPolishing(false);
        }
    };
    return (
        <div>
            <StepHeader caption="Step 4 of 8" title="Describe the property" desc="A few lines is enough. AI will polish it." />
            <div className="space-y-5">
                <div>
                    <label className="field-label">Your words</label>
                    <textarea rows={6} className="field font-sans" data-testid="field-description-raw"
                              placeholder="Spacious 3BHK in a quiet pocket of Koregaon Park. Cross-ventilated. Walking distance to Osho garden."
                              value={listing.description_raw} onChange={(e) => patch({ description_raw: e.target.value })} />
                </div>

                <div>
                    <label className="field-label">Tone</label>
                    <div className="flex flex-wrap gap-2">
                        {TONES.map(t => (
                            <button key={t.id} onClick={() => patch({ tone: t.id })} data-testid={`tone-${t.id}`}
                                    className={`px-3 py-1.5 rounded-pill text-sm border transition
                                    ${listing.tone === t.id ? "bg-ink text-paper border-ink" : "bg-paper text-muted border-line hover:border-goldSoft"}`}>
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                <button onClick={polish} disabled={polishing} className="btn-primary flex items-center gap-2" data-testid="polish-btn">
                    {polishing ? <><Loader2 size={14} className="animate-spin" /> Polishing with Claude…</> : <><Sparkles size={14} /> Polish with AI</>}
                </button>
                {err && <div className="text-sm text-rose">{err}</div>}

                {listing.description_polished && (
                    <div className="surface p-6 bg-cream" data-testid="polished-preview">
                        <div className="caption mb-2">Polished</div>
                        <div className="font-display text-lg leading-relaxed whitespace-pre-wrap">{listing.description_polished}</div>
                        <button onClick={() => patch({ description_polished: "" })} className="btn-ghost text-xs mt-3">Clear &amp; re-polish</button>
                    </div>
                )}
            </div>
        </div>
    );
}

function Step5({ listing, patch }) {
    const [uploading, setUploading] = useState(false);
    const photos = listing.photos || [];
    const onFiles = async (files) => {
        setUploading(true);
        try {
            const next = [...photos];
            for (const f of Array.from(files)) {
                const fd = new FormData();
                fd.append("file", f);
                const { data } = await api.post("/uploads/photo", fd, { headers: { "Content-Type": "multipart/form-data" } });
                next.push({ id: data.id, url: data.url, is_cover: next.length === 0, order: next.length });
            }
            await patch({ photos: next });
        } finally {
            setUploading(false);
        }
    };
    const removePhoto = async (pid) => {
        await patch({ photos: photos.filter(p => p.id !== pid).map((p, i) => ({ ...p, order: i })) });
    };
    return (
        <div>
            <StepHeader caption="Step 5 of 8" title="Photos" desc="Up to 15. JPG, PNG, or WebP. Auto-compressed." />
            <label className="block border-2 border-dashed border-line rounded-lg p-10 text-center cursor-pointer hover:border-gold hover:bg-cream transition" data-testid="photo-dropzone">
                <Upload size={28} className="mx-auto text-muted mb-3" />
                <div className="font-display text-xl">Drop photos here</div>
                <div className="text-sm text-muted mt-1">or click to browse</div>
                <input type="file" multiple accept="image/*" className="hidden"
                       onChange={(e) => onFiles(e.target.files)} />
            </label>
            {uploading && <div className="text-sm text-muted mt-3 flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Uploading…</div>}

            {photos.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mt-6">
                    {photos.map(p => (
                        <div key={p.id} className="relative group aspect-[4/3] rounded-md overflow-hidden border border-line">
                            <img src={`${BACKEND_URL}${p.url}`} className="w-full h-full object-cover" alt="" />
                            <button onClick={() => removePhoto(p.id)}
                                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-ink/80 text-paper flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                                <X size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function Step6({ listing, patch }) {
    const photos = listing.photos || [];
    return (
        <div>
            <StepHeader caption="Step 6 of 8" title="Cover" desc="Pick a hero photo and a style." />

            <div className="mb-8">
                <label className="field-label">Hero photo</label>
                {photos.length === 0 ? (
                    <div className="text-sm text-muted">Upload photos in the previous step first.</div>
                ) : (
                    <div className="grid grid-cols-4 gap-3">
                        {photos.map(p => (
                            <button key={p.id} onClick={() => patch({ cover_photo_id: p.id })} data-testid={`cover-photo-${p.id}`}
                                    className={`relative aspect-[3/4] rounded-md overflow-hidden border-2 transition
                                        ${listing.cover_photo_id === p.id ? "border-gold" : "border-line hover:border-goldSoft"}`}>
                                <img src={`${BACKEND_URL}${p.url}`} className="w-full h-full object-cover" alt="" />
                                {listing.cover_photo_id === p.id && (
                                    <span className="absolute top-1 right-1 bg-gold text-ivory rounded-full w-6 h-6 flex items-center justify-center"><Star size={12} /></span>
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div>
                <label className="field-label">Cover style</label>
                <div className="grid grid-cols-2 gap-3">
                    {COVER_STYLES.map(s => (
                        <Choice key={s.id} testId={`cover-style-${s.id}`}
                                active={listing.cover_style === s.id}
                                onClick={() => patch({ cover_style: s.id })}
                                title={s.name} sub={s.desc} />
                    ))}
                </div>
            </div>
        </div>
    );
}

function Step7({ listing, patch }) {
    const places = listing.nearby || [];
    const update = (i, k, v) => {
        const next = [...places];
        next[i] = { ...next[i], [k]: v };
        patch({ nearby: next });
    };
    const add = () => patch({ nearby: [...places, { category: "School", name: "", distance: "" }] });
    const remove = (i) => patch({ nearby: places.filter((_, j) => j !== i) });
    return (
        <div>
            <StepHeader caption="Step 7 of 8" title="What's nearby" desc="Schools, hospitals, supermarkets, transit. Add a few." />
            <div className="space-y-3">
                {places.map((p, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center surface p-3">
                        <select className="field col-span-3" value={p.category} onChange={(e) => update(i, "category", e.target.value)}>
                            {["School","Hospital","Supermarket","Transit","Park","Other"].map(c => <option key={c}>{c}</option>)}
                        </select>
                        <input className="field col-span-6" placeholder="Name" value={p.name} onChange={(e) => update(i, "name", e.target.value)} data-testid={`nearby-name-${i}`} />
                        <input className="field col-span-2" placeholder="1.2 km" value={p.distance} onChange={(e) => update(i, "distance", e.target.value)} />
                        <button onClick={() => remove(i)} className="text-muted hover:text-rose"><X size={16} /></button>
                    </div>
                ))}
                <button onClick={add} className="btn-secondary" data-testid="add-nearby">+ Add place</button>
            </div>
        </div>
    );
}

function Step8({ listing, generate, generating }) {
    return (
        <div data-testid="step-preview">
            <StepHeader caption="Step 8 of 8" title="Review &amp; generate" desc="Quick summary. Then we generate your PDF." />
            <div className="surface p-8 space-y-4">
                <Row k="Type" v={`${listing.listing_type === "sale" ? "For Sale" : "For Rent"} · ${listing.property_type}`} />
                <Row k="Name" v={listing.property_name || "—"} />
                <Row k="Locality" v={listing.details?.locality || "—"} />
                <Row k="Price" v={listing.details?.price || "—"} />
                {listing.property_type !== "plot" && (
                    <Row k="Layout" v={`${listing.details?.bedrooms || 0} BR · ${listing.details?.bathrooms || 0} BA · ${listing.details?.car_parks || 0} parking`} />
                )}
                <Row k="Photos" v={`${listing.photos?.length || 0} uploaded`} />
                <Row k="Cover style" v={listing.cover_style} />
                <Row k="Nearby" v={`${listing.nearby?.length || 0} places`} />
                <Row k="Description" v={listing.description_polished ? "Polished by AI" : (listing.description_raw ? "Manual" : "—")} />
            </div>

            {listing.pdf_url && (
                <div className="mt-6 surface p-6 bg-cream flex items-center justify-between" data-testid="pdf-ready">
                    <div>
                        <div className="caption mb-1">Generated</div>
                        <div className="font-display text-2xl">Your PDF is ready.</div>
                    </div>
                    <a href={`${BACKEND_URL}${listing.pdf_url}`} target="_blank" rel="noreferrer"
                       className="btn-primary flex items-center gap-2" data-testid="download-pdf">
                        <Download size={16} /> Download
                    </a>
                </div>
            )}
        </div>
    );
}

function Row({ k, v }) {
    return (
        <div className="flex justify-between border-b border-line pb-3 last:border-b-0">
            <span className="caption">{k}</span>
            <span className="font-display text-lg">{v}</span>
        </div>
    );
}

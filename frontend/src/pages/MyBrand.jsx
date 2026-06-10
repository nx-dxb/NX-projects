import { useEffect, useState } from "react";
import { api } from "../lib/api";

const SWATCHES = ["#8B6F47", "#1A1814", "#6B7C5A", "#A4513B", "#3E5A6B", "#C9A876", "#2E3A24", "#7B3F2C"];

export default function MyBrand() {
    const [brand, setBrand] = useState(null);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        api.get("/brand").then((r) => setBrand(r.data));
    }, []);

    if (!brand) return <div className="text-muted">Loading…</div>;

    const update = (k, v) => setBrand((b) => ({ ...b, [k]: v }));

    const handleLogoUpload = (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => update("logo_data_url", reader.result);
        reader.readAsDataURL(f);
    };

    const save = async () => {
        setSaving(true);
        setSaved(false);
        try {
            const { data } = await api.put("/brand", brand);
            setBrand(data);
            setSaved(true);
            setTimeout(() => setSaved(false), 2200);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div data-testid="my-brand-page" className="max-w-4xl">
            <div className="caption mb-3">Settings</div>
            <h1 className="font-display text-4xl mb-2">My brand.</h1>
            <p className="text-muted mb-10">Set once. Applied to every PDF you generate.</p>

            <div className="surface p-8 space-y-8">
                {/* Logo */}
                <div>
                    <label className="field-label">Logo</label>
                    <div className="flex items-center gap-5">
                        <div className="w-28 h-28 rounded-md border border-line bg-cream flex items-center justify-center overflow-hidden">
                            {brand.logo_data_url ? (
                                <img src={brand.logo_data_url} alt="logo" className="max-w-full max-h-full object-contain" />
                            ) : (
                                <span className="text-xs text-muted">No logo</span>
                            )}
                        </div>
                        <label className="btn-secondary cursor-pointer" data-testid="brand-logo-upload">
                            Upload logo
                            <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                        </label>
                        {brand.logo_data_url && (
                            <button className="btn-ghost text-rose" onClick={() => update("logo_data_url", "")}>Remove</button>
                        )}
                    </div>
                </div>

                {/* Identity */}
                <div className="grid md:grid-cols-2 gap-5">
                    <div>
                        <label className="field-label">Agency name</label>
                        <input className="field" data-testid="brand-agency-name"
                               value={brand.agency_name} onChange={(e) => update("agency_name", e.target.value)} />
                    </div>
                    <div>
                        <label className="field-label">Your name</label>
                        <input className="field" data-testid="brand-broker-name"
                               value={brand.broker_name} onChange={(e) => update("broker_name", e.target.value)} />
                    </div>
                    <div className="md:col-span-2">
                        <label className="field-label">Tagline (optional)</label>
                        <input className="field" placeholder="e.g. Homes for people who like quiet rooms."
                               value={brand.tagline} onChange={(e) => update("tagline", e.target.value)} />
                    </div>
                    <div>
                        <label className="field-label">Phone</label>
                        <input className="field" value={brand.phone} onChange={(e) => update("phone", e.target.value)} />
                    </div>
                    <div>
                        <label className="field-label">Email</label>
                        <input className="field" value={brand.email} onChange={(e) => update("email", e.target.value)} />
                    </div>
                    <div className="md:col-span-2">
                        <label className="field-label">RERA Number (optional)</label>
                        <input className="field" value={brand.rera_number} onChange={(e) => update("rera_number", e.target.value)} />
                    </div>
                </div>

                {/* Colors */}
                <div>
                    <label className="field-label">Primary colour</label>
                    <div className="flex items-center gap-3 flex-wrap">
                        {SWATCHES.map((c) => (
                            <button key={c} onClick={() => update("primary_color", c)}
                                    className={`w-9 h-9 rounded-full border-2 transition ${brand.primary_color === c ? "border-ink" : "border-transparent"}`}
                                    style={{ background: c }} aria-label={c} />
                        ))}
                        <input type="color" className="w-10 h-10 border border-line rounded-md bg-transparent cursor-pointer"
                               value={brand.primary_color} onChange={(e) => update("primary_color", e.target.value)} />
                        <span className="text-xs text-muted ml-2 font-mono">{brand.primary_color}</span>
                    </div>
                </div>

                {/* Save */}
                <div className="flex items-center gap-3 pt-2">
                    <button className="btn-primary" onClick={save} disabled={saving} data-testid="brand-save-btn">
                        {saving ? "Saving…" : "Save brand"}
                    </button>
                    {saved && <span className="text-sm text-sage">Saved.</span>}
                </div>
            </div>
        </div>
    );
}

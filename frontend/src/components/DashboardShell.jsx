import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, FilePlus2, FileText, Palette, Home } from "lucide-react";

const navItems = [
    { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true, id: "nav-dashboard" },
    { to: "/app/new", label: "New PDF", icon: FilePlus2, primary: true, id: "nav-new" },
    { to: "/app/pdfs", label: "My PDFs", icon: FileText, id: "nav-pdfs" },
    { to: "/app/brand", label: "My Brand", icon: Palette, id: "nav-brand" },
];

export default function DashboardShell() {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen bg-paper text-ink flex">
            {/* Sidebar */}
            <aside className="w-60 shrink-0 border-r border-line bg-paper sticky top-0 h-screen p-5 flex flex-col">
                <Link to="/" className="flex items-center gap-2 mb-12 px-2" data-testid="shell-logo">
                    <span className="w-2 h-2 rounded-full bg-gold inline-block" />
                    <span className="font-display text-xl">Brochure</span>
                </Link>
                <nav className="flex flex-col gap-1">
                    {navItems.map(({ to, label, icon: Icon, end, primary, id }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            data-testid={id}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition
                                ${primary && !isActive ? "bg-gold text-ivory hover:bg-[#735836]" : ""}
                                ${!primary && isActive ? "bg-cream text-ink" : ""}
                                ${!primary && !isActive ? "text-muted hover:bg-cream hover:text-ink" : ""}
                                ${primary && isActive ? "bg-gold text-ivory" : ""}`
                            }
                        >
                            <Icon size={16} />
                            {label}
                        </NavLink>
                    ))}
                </nav>
                <div className="mt-auto">
                    <Link to="/" className="flex items-center gap-2 text-xs text-muted hover:text-ink transition px-3 py-2">
                        <Home size={14} /> Back to landing
                    </Link>
                </div>
            </aside>

            {/* Main */}
            <main className="flex-1 min-w-0">
                <header className="h-16 border-b border-line bg-paper/80 backdrop-blur sticky top-0 z-20 flex items-center justify-between px-10">
                    <div className="caption">Broker Workspace</div>
                    <button onClick={() => navigate("/app/new")} className="btn-primary text-sm" data-testid="shell-new-cta">
                        + New PDF
                    </button>
                </header>
                <div className="max-w-[1100px] mx-auto px-10 py-10 page-enter">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

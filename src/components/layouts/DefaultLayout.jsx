import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useStateContext } from "../../contexts/ContextProvider";
import axiosClient from '../../axios/axios-client';
import { useState } from 'react';

const NAV = [
    { group: "Main",      items: [
        { to: "/dashboard", icon: "⬡", label: "Dashboard" },
        { to: "/orders",    icon: "📦", label: "Orders" },
    ]},
    { group: "Catalogue", items: [
        { to: "/books",      icon: "📚", label: "Books" },
        { to: "/categories", icon: "🏷️",  label: "Categories" },
    ]},
    { group: "Admin",     items: [
        { to: "/users", icon: "👤", label: "Users" },
    ]},
];

const BRAND_GRADIENT = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";

function GradeALogo({ size = 36 }) {
    return <img src="/image.png" alt="Grade A Book Shop" width={size} height={size} style={{ objectFit:"contain" }} />;
}

export default function DefaultLayout() {
    const { user, token, userLoading, setUser, setToken } = useStateContext();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);

    if (!token) return <Navigate to="/login" />;
    if (userLoading) return null; // wait for /me before checking role
    if (user?.role !== 'admin') return <Navigate to="/shop" replace />;

    const onLogout = (e) => {
        e.preventDefault();
        axiosClient.post('/logout').then(() => {
            setUser({});
            setToken(null);
        });
    };

    const isActive = (path) => location.pathname === path;

    const pageTitle = NAV.flatMap(g => g.items).find(i => isActive(i.to))?.label || "Dashboard";

    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "#F4F7FF", fontFamily: "'Segoe UI', sans-serif" }}>
            {/* ── Sidebar ── */}
            <aside style={{
                width: collapsed ? 64 : 240,
                background: "#1C2233",
                display: "flex",
                flexDirection: "column",
                transition: "width .25s",
                flexShrink: 0,
                position: "sticky",
                top: 0,
                height: "100vh",
                overflowY: "auto",
                overflowX: "hidden",
            }}>
                {/* Brand */}
                <div style={{ padding: "20px 16px 12px", display: "flex", alignItems: "center", gap: 10 }}>
                    <GradeALogo size={36} />
                    {!collapsed && (
                        <div>
                            <div style={{ color: "white", fontWeight: 800, fontSize: 14, letterSpacing: ".5px", lineHeight: 1.1 }}>The Grade A</div>
                            <div style={{ fontSize: 10, background: BRAND_GRADIENT, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontWeight: 700, letterSpacing: 1 }}>BOOK SHOP</div>
                        </div>
                    )}
                    <button onClick={() => setCollapsed(c => !c)} style={{ marginLeft: "auto", background: "none", border: "none", color: "#8892a4", cursor: "pointer", fontSize: 16, padding: 0 }}>
                        {collapsed ? "→" : "←"}
                    </button>
                </div>

                {/* Gradient rule */}
                <div style={{ height: 2, background: BRAND_GRADIENT, margin: "0 0 8px" }} />

                {/* Nav groups */}
                {NAV.map(group => (
                    <div key={group.group} style={{ marginBottom: 8 }}>
                        {!collapsed && (
                            <div style={{ padding: "8px 16px 4px", color: "#4a5568", fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>
                                {group.group}
                            </div>
                        )}
                        {group.items.map(({ to, icon, label }) => (
                            <Link key={to} to={to} style={{
                                display: "flex", alignItems: "center", gap: 10,
                                padding: collapsed ? "10px 0" : "10px 16px",
                                justifyContent: collapsed ? "center" : "flex-start",
                                textDecoration: "none",
                                color: isActive(to) ? "#F5C518" : "#a0aec0",
                                background: isActive(to) ? "rgba(245,197,24,.08)" : "transparent",
                                borderLeft: isActive(to) ? "3px solid #F5C518" : "3px solid transparent",
                                fontSize: 13,
                                fontWeight: isActive(to) ? 700 : 400,
                                transition: "all .15s",
                            }}>
                                <span style={{ fontSize: 16 }}>{icon}</span>
                                {!collapsed && label}
                            </Link>
                        ))}
                    </div>
                ))}

                {/* Spacer */}
                <div style={{ flex: 1 }} />

                {/* User card */}
                <div style={{ padding: "12px 16px", borderTop: "1px solid #2d3748" }}>
                    {!collapsed && (
                        <>
                            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                                <div style={{
                                    width: 34, height: 34, borderRadius: "50%",
                                    background: BRAND_GRADIENT,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    color: "#fff", fontWeight: 800, fontSize: 14, flexShrink: 0
                                }}>
                                    {(user.name || "U")[0].toUpperCase()}
                                </div>
                                <div>
                                    <div style={{ color: "white", fontSize: 13, fontWeight: 600 }}>{user.name || "User"}</div>
                                    <div style={{ color: "#F5C518", fontSize: 11, textTransform: "capitalize" }}>{user.role || "admin"}</div>
                                </div>
                            </div>
                        </>
                    )}
                    <a href="#" onClick={onLogout} style={{
                        display: "flex", alignItems: "center", gap: 8, justifyContent: collapsed ? "center" : "flex-start",
                        color: "#fc8181", fontSize: 13, textDecoration: "none", fontWeight: 600,
                    }}>
                        <span>⏏</span>{!collapsed && "Logout"}
                    </a>
                </div>
            </aside>

            {/* ── Main content ── */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
                {/* Header */}
                <header style={{
                    background: "white", borderBottom: "1px solid #e2e8f0",
                    padding: "0 24px", height: 56,
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    position: "sticky", top: 0, zIndex: 10,
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#718096", fontSize: 13 }}>
                        <GradeALogo size={20} />
                        <span>Admin</span>
                        <span style={{ color: "#cbd5e0" }}>/</span>
                        <span style={{ color: "#1C2233", fontWeight: 700 }}>{pageTitle}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        <span style={{ fontSize: 13, color: "#718096" }}>
                            {new Date().toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' })}
                        </span>
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: BRAND_GRADIENT, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 800, fontSize: 13 }}>
                            {(user.name || "U")[0].toUpperCase()}
                        </div>
                    </div>
                </header>

                <main style={{ flex: 1, padding: "24px", overflowY: "auto" }}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

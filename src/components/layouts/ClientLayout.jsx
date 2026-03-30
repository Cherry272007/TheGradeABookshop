import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useStateContext } from '../../contexts/ContextProvider';
import axiosClient from '../../axios/axios-client';
import { FaFacebook, FaTelegramPlane, FaEnvelope } from "react-icons/fa";

const BRAND = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";
const API_BASE = import.meta.env.VITE_API_BASE_URL;

function Logo({ size=34 }) {
    return (
        <img
            src="/image.png"
            alt="Grade A"
            width={size}
            height={size}
            style={{ objectFit:"contain" }}
        />
    );
}

export default function ClientLayout() {
    const { user, token, setUser, setToken } = useStateContext();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        if (!token) return;
        axiosClient.get('/me')
            .then(res => {
                const u = res.data?.data || res.data;
                setUser(prev => ({
                    ...prev,
                    ...u,
                    _imgTs: prev._imgTs || Date.now()
                }));
            })
            .catch(() => {});
    }, [token]);

    const onLogout = (e) => {
        e.preventDefault();
        axiosClient.post('/logout').finally(() => {
            setUser({});
            setToken(null);
            navigate('/login');
        });
    };

    const isActive = (to) =>
        location.pathname === to ||
        (to !== '/shop' && location.pathname.startsWith(to));

    const navLink = (to, label) => (
        <Link
            key={to}
            to={to}
            style={{
                textDecoration:"none",
                color: isActive(to) ? "#F07A1A" : "#2d3748",
                fontWeight: isActive(to) ? 700 : 500,
                fontSize: 14,
                borderBottom: isActive(to)
                    ? "2px solid #F07A1A"
                    : "2px solid transparent",
                paddingBottom: 2
            }}
        >
            {label}
        </Link>
    );

    const avatarUrl = user?.profile_image
        ? (user.profile_image.startsWith('http')
            ? user.profile_image
            : `${API_BASE}/storage/${user.profile_image}`) +
          `?t=${user._imgTs || 0}`
        : null;

    const avatarEl = avatarUrl
        ? (
            <img
                src={avatarUrl}
                alt=""
                style={{
                    width:26,
                    height:26,
                    borderRadius:"50%",
                    objectFit:"cover"
                }}
            />
        )
        : (
            <div style={{
                width:26,
                height:26,
                borderRadius:"50%",
                background:BRAND,
                display:"flex",
                alignItems:"center",
                justifyContent:"center",
                color:"white",
                fontWeight:700,
                fontSize:12
            }}>
                {(user?.name || "U")[0].toUpperCase()}
            </div>
        );

    const isAdmin = user?.role === 'admin';

    const menuItems = [
        ...(isAdmin ? [["/shop/settings","⚙ Settings"]] : []),
        ["/shop/my-orders","📦 My Orders"],
        ["/shop/profile","👤 Profile"],
    ];

    return (
        <div style={{
            minHeight:"100vh",
            display:"flex",
            flexDirection:"column",
            background:"#FAFAF8",
            fontFamily:"Georgia,serif"
        }}>
            {/* Navbar */}
            <header style={{
                background:"white",
                borderBottom:"1px solid #e2e8f0",
                position:"sticky",
                top:0,
                zIndex:100
            }}>
                <div style={{
                    maxWidth:1200,
                    margin:"0 auto",
                    padding:"0 24px",
                    height:64,
                    display:"flex",
                    alignItems:"center",
                    gap:24
                }}>
                    {/* Logo */}
                    <Link to="/shop" style={{
                        textDecoration:"none",
                        display:"flex",
                        alignItems:"center",
                        gap:10
                    }}>
                        <Logo size={34}/>
                        <div>
                            <div style={{ fontWeight:800 }}>The Grade A</div>
                            <div style={{
                                fontSize:9,
                                background:BRAND,
                                WebkitBackgroundClip:"text",
                                WebkitTextFillColor:"transparent"
                            }}>
                                BOOK SHOP
                            </div>
                        </div>
                    </Link>

                    {/* Left nav */}
                    <nav style={{ display:"flex", gap:24, flex:1 }}>
                        {navLink("/shop","Home")}
                        {navLink("/shop/books","Books")}
                        {navLink("/shop/about","About")}
                        {navLink("/shop/contact","Contact")}
                        {isAdmin && navLink("/shop/settings","⚙ Settings")}
                    </nav>

                    {/* Right side */}
                    <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                        {/* Cart */}
                        {navLink("/shop/cart","🛒")}

                        {/* User */}
                        {token ? (
                            <div
                                style={{ position:"relative" }}
                                onMouseLeave={() => setMenuOpen(false)}
                            >
                                <button
                                    onMouseEnter={()=>setMenuOpen(true)}
                                    style={{
                                        display:"flex",
                                        alignItems:"center",
                                        gap:8,
                                        border:"1px solid #e2e8f0",
                                        borderRadius:20,
                                        padding:"6px 12px",
                                        background:"white",
                                        cursor:"pointer"
                                    }}
                                >
                                    {avatarEl}
                                    {user?.name}
                                </button>

                                {menuOpen && (
                                    <div style={{
                                        position:"absolute",
                                        right:0,
                                        top:"calc(100% + 0px)",
                                        background:"white",
                                        border:"1px solid #e2e8f0",
                                        borderRadius:10,
                                        boxShadow:"0 8px 24px rgba(0,0,0,0.12)",
                                        minWidth:180,
                                        overflow:"hidden",
                                        zIndex:200
                                    }}>
                                        {menuItems.map(([to,label])=>(
                                            <Link
                                                key={to}
                                                to={to}
                                                style={{
                                                    display:"block",
                                                    padding:"10px 16px",
                                                    textDecoration:"none",
                                                    color:"#2d3748",
                                                    fontSize:13,
                                                    borderBottom:"1px solid #f1f5f9"
                                                }}
                                                onMouseEnter={e => e.currentTarget.style.background="#f7fafc"}
                                                onMouseLeave={e => e.currentTarget.style.background="transparent"}
                                            >
                                                {label}
                                            </Link>
                                        ))}

                                        <a
                                            href="#"
                                            onClick={onLogout}
                                            style={{
                                                display:"block",
                                                padding:"10px 16px",
                                                textDecoration:"none",
                                                color:"#e53e3e",
                                                fontSize:13,
                                                fontWeight:500
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.background="#fff5f5"}
                                            onMouseLeave={e => e.currentTarget.style.background="transparent"}
                                        >
                                            ⏏ Logout
                                        </a>
                                    </div>
                                )}
                            </div>
                        ) : (
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                {/* Login Button */}
                                <Link 
                                    to="/login" 
                                    style={{
                                        textDecoration: "none",
                                        background:"#00a6ff",
                                        color: "#ffffff",
                                        fontSize: 14,
                                        fontWeight: 600,
                                        padding: "8px 16px",
                                        borderRadius: 8,
                                        transition: "all 0.2s"
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
                                    onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
                                >
                                    Login
                                </Link>

                                {/* Sign Up Button */}
                                <Link 
                                    to="/register" 
                                    style={{
                                        textDecoration: "none",
                                        background: BRAND,
                                        color: "white",
                                        fontSize: 14,
                                        fontWeight: 700,
                                        padding: "8px 20px",
                                        borderRadius: 8,
                                        boxShadow: "0 4px 12px rgba(240, 122, 26, 0.25)",
                                        transition: "transform 0.2s, boxShadow 0.2s"
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.transform = "translateY(-1px)";
                                        e.currentTarget.style.boxShadow = "0 6px 15px rgba(240, 122, 26, 0.35)";
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.transform = "translateY(0)";
                                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(240, 122, 26, 0.25)";
                                    }}
                                >
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Main */}
            <main style={{ flex:1 }}>
                <Outlet/>
            </main>

            {/* Footer (unchanged) */}
            <footer style={{
                background:"#1C2233",
                color:"#8892a4",
                textAlign:"center",
                padding:"28px 16px",
                fontSize:13,
                fontFamily:"sans-serif"
            }}>
                <div style={{ marginBottom:10 }}>
                    <span style={{
                        background:BRAND,
                        WebkitBackgroundClip:"text",
                        WebkitTextFillColor:"transparent",
                        fontWeight:800
                    }}>
                        The Grade A Book Shop
                    </span>
                </div>

                <div style={{
                    display:"flex",
                    flexWrap:"wrap",
                    justifyContent:"center",
                    gap:"20px",
                    marginBottom:12,
                    fontSize:14,
                }}>
                    <a href="https://www.facebook.com/share/18bNP7gsHs/?mibextid=wwXIfr" target="_blank"
                       style={{ color:"#ffffff", textDecoration:"none", display:"flex", alignItems:"center", gap:"6px" }}>
                        <FaFacebook color="#1877F2" size={16}/>
                        <b>Facebook :</b> The Grade A BookShop
                    </a>

                    <a href="mailto:sovannarachan29@yahoo.com"
                       style={{ color:"#ffffff", textDecoration:"none", display:"flex", alignItems:"center", gap:"6px" }}>
                        <FaEnvelope size={16}/>
                        <b>Email :</b> sovannarachan29@yahoo.com
                    </a>

                    <a href="tel:0884014987"
                       style={{ color:"#ffffff", textDecoration:"none", display:"flex", alignItems:"center", gap:"6px" }}>
                        📞 <b>Phone :</b> 088 4014 987
                    </a>

                    <a href="https://t.me/chernaraBook" target="_blank"
                       style={{ color:"#ffffff", textDecoration:"none", display:"flex", alignItems:"center", gap:"6px" }}>
                        <FaTelegramPlane color="#229ED9" size={16}/>
                        <b>Telegram :</b> @chernaraBook
                    </a>
                </div>

                <div style={{ fontSize:12 }}>
                    © {new Date().getFullYear()} All rights reserved.
                </div>
            </footer>
        </div>
    );
}
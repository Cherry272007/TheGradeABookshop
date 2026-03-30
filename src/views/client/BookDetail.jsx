import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axiosClient from '../../axios/axios-client';
import { useStateContext } from '../../contexts/ContextProvider';

const SPINE_COLORS = ["#F5C518","#F07A1A","#1ABFAA","#29B6D8","#3D6FD4","#5B4FCF"];

function ExpandableDescription({ text }) {
    const [expanded, setExpanded] = useState(false);
    return (
        <div style={{ marginBottom: 24 }}>
            <p style={{
                fontSize: 15, color: "#4a5568", lineHeight: 1.7, margin: 0,
                display: "-webkit-box", WebkitLineClamp: expanded ? "unset" : 3,
                WebkitBoxOrient: "vertical", overflow: "hidden",
            }}>
                {text}
            </p>
            <button
                onClick={() => setExpanded(e => !e)}
                style={{ marginTop: 6, background: "none", border: "none", cursor: "pointer", color: "#F07A1A", fontWeight: 700, fontSize: 13, padding: 0, fontFamily: "sans-serif" }}
            >
                {expanded ? "Show less ▲" : "See more ▼"}
            </button>
        </div>
    );
}

export default function BookDetail() {
    const { user } = useStateContext();
    const isAdmin = user?.role === 'admin';
    const { id } = useParams();
    const [book,  setBook]  = useState(null);
    const [loading, setLoading] = useState(true);
    const [qty,   setQty]   = useState(1);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        axiosClient.get(`/books/${id}`)
            .then(res => {
                const b = res.data?.data || res.data;
                console.log('[BookDetail] book:', b);
                console.log('[BookDetail] cover_image:', b?.cover_image);
                setBook(b);
            })
            .finally(() => setLoading(false));
    }, [id]);

    const navigate = useNavigate();

    const addToCart = () => {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existing = cart.find(i => i.id === book.id);
        let newCart;
        if (existing) {
            newCart = cart.map(i => i.id === book.id ? { ...i, qty: i.qty + qty } : i);
        } else {
            newCart = [...cart, { ...book, qty }];
        }
        localStorage.setItem('cart', JSON.stringify(newCart));
        setToast(`Added ${qty} copy${qty > 1 ? 'ies' : ''} to cart!`);
        setTimeout(() => setToast(null), 2500);
    };

    const buyNow = () => {
        const cart     = JSON.parse(localStorage.getItem('cart') || '[]');
        const existing = cart.find(i => i.id === book.id);
        const newCart  = existing
            ? cart.map(i => i.id === book.id ? { ...i, qty: i.qty + qty } : i)
            : [...cart, { ...book, qty }];
        localStorage.setItem('cart', JSON.stringify(newCart));
        navigate('/shop/checkout');
    };

    if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#a0aec0", fontFamily: "sans-serif" }}>Loading…</div>;
    if (!book)   return <div style={{ textAlign: "center", padding: 80, color: "#fc8181", fontFamily: "sans-serif" }}>Book not found.</div>;

    const color = SPINE_COLORS[book.id % SPINE_COLORS.length];

    return (
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px", fontFamily: "Georgia, serif" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
                <Link to="/shop" style={{ color:"#718096", fontSize:13, textDecoration:"none", fontFamily:"sans-serif", display:"inline-flex", alignItems:"center", gap:4 }}>
                    ← Back to shop
                </Link>
                {isAdmin && (
                    <div style={{ display:"flex", gap:8, fontFamily:"sans-serif" }}>
                        <Link to="/shop/books" style={{ padding:"7px 16px", background:"#f7fafc", border:"1px solid #e2e8f0", borderRadius:8, textDecoration:"none", color:"#4a5568", fontSize:13, fontWeight:600 }}>
                            ← All Books
                        </Link>
                        <Link to="/books" style={{ padding:"7px 16px", background:"#3D6FD4", color:"white", borderRadius:8, textDecoration:"none", fontSize:13, fontWeight:700 }}>
                            ✏ Edit in Admin
                        </Link>
                        <Link to="/dashboard" style={{ padding:"7px 16px", background:"#1C2233", color:"white", borderRadius:8, textDecoration:"none", fontSize:13, fontWeight:700 }}>
                            ⬡ Dashboard
                        </Link>
                    </div>
                )}
            </div>

            <div style={{ display: "flex", gap: 48, flexWrap: "wrap", alignItems: "flex-start" }}>
                {/* Book cover */}
                {(() => {
                    // Strip any accidental leading slash from cover_image before joining
                    const coverUrl = book.cover_image_url || null;
                    return (
                        <div style={{
                            width: 210, height: 300, flexShrink: 0,
                            borderRadius: "4px 16px 16px 4px",
                            boxShadow: "8px 8px 24px rgba(0,0,0,.2)",
                            overflow: "hidden",
                            background: `linear-gradient(135deg, ${color}33, ${color}66)`,
                            borderLeft: `8px solid ${color}`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                            {coverUrl
                                ? <img
                                    src={coverUrl}
                                    alt={book.title}
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                    onError={e => { e.target.style.display = 'none'; }}
                                  />
                                : <div style={{ textAlign: "center", padding: 16 }}>
                                    <div style={{ fontSize: 14, fontWeight: 800, color: "#1C2233", lineHeight: 1.4 }}>{book.title}</div>
                                    {book.author && <div style={{ fontSize: 11, color: "#718096", marginTop: 8, fontStyle: "italic" }}>{book.author}</div>}
                                  </div>
                            }
                        </div>
                    );
                })()}

                {/* Details */}
                <div style={{ flex: 1, minWidth: 260 }}>
                    <h1 style={{ fontSize: 28, fontWeight: 900, color: "#1C2233", margin: "0 0 8px", lineHeight: 1.2 }}>{book.title}</h1>
                    {book.author && <p style={{ fontSize: 16, color: "#718096", margin: "0 0 16px", fontStyle: "italic" }}>by {book.author}</p>}

                    {book.category && (
                        <span style={{ fontSize: 12, background: `${color}22`, color, padding: "3px 10px", borderRadius: 10, fontWeight: 600, fontFamily: "sans-serif" }}>
                            {book.category.name}
                        </span>
                    )}

                    <div style={{ fontSize: 32, fontWeight: 900, color: "#F07A1A", margin: "20px 0 4px" }}>
                        ${parseFloat(book.price||0).toFixed(2)}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, fontFamily: "sans-serif" }}>
                        <div style={{
                            width: 10, height: 10, borderRadius: "50%",
                            background: book.stock > 0 ? "#48bb78" : "#fc8181",
                        }} />
                        <span style={{ fontSize: 14, color: book.stock > 0 ? "#48bb78" : "#fc8181", fontWeight: 600 }}>
                            {book.stock > 0 ? `In stock (${book.stock} available)` : "Out of stock"}
                        </span>
                    </div>

                    {book.description && (
                        <ExpandableDescription text={book.description} />
                    )}

                    {/* Add to cart */}
                    {book.stock > 0 && (
                        <div style={{ display: "flex", gap: 12, alignItems: "center", fontFamily: "sans-serif" }}>
                            <div style={{ display: "flex", alignItems: "center", border: "1px solid #e2e8f0", borderRadius: 8, overflow: "hidden" }}>
                                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ padding: "8px 14px", background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#4a5568" }}>−</button>
                                <span style={{ padding: "8px 12px", fontWeight: 700, minWidth: 32, textAlign: "center" }}>{qty}</span>
                                <button onClick={() => setQty(q => Math.min(book.stock, q + 1))} style={{ padding: "8px 14px", background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#4a5568" }}>+</button>
                            </div>
                            <button onClick={addToCart} style={{
                                padding: "10px 28px", background: "#1C2233", color: "white",
                                border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer", fontSize: 14,
                            }}>
                                🛒 Add to Cart
                            </button>
                            <button onClick={buyNow} style={{
                                padding: "10px 28px", background: "#F07A1A", color: "white",
                                border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer", fontSize: 14,
                            }}>
                                ⚡ Buy Now
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {toast && (
                <div style={{
                    position: "fixed", bottom: 24, right: 24, background: "#1C2233", color: "white",
                    padding: "12px 20px", borderRadius: 10, fontSize: 14, fontFamily: "sans-serif",
                    boxShadow: "0 8px 24px rgba(0,0,0,.3)", borderLeft: "4px solid #F5C518", zIndex: 9999,
                }}>
                    ✅ {toast}
                </div>
            )}
        </div>
    );
}

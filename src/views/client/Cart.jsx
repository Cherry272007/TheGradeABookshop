import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const SPINE_COLORS = ["#F5C518","#F07A1A","#1ABFAA","#29B6D8","#3D6FD4","#5B4FCF"];

export default function Cart() {
    const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));
    const navigate = useNavigate();

    const updateQty = (id, qty) => {
        const updated = cart.map(i => i.id === id ? { ...i, qty: Math.max(1, qty) } : i);
        setCart(updated);
        localStorage.setItem('cart', JSON.stringify(updated));
    };

    const removeItem = (id) => {
        const updated = cart.filter(i => i.id !== id);
        setCart(updated);
        localStorage.setItem('cart', JSON.stringify(updated));
    };

    const subtotal = cart.reduce((sum, i) => sum + parseFloat(i.price||0) * i.qty, 0);
    
    return (
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px", fontFamily: "Georgia, serif" }}>
            <h1 style={{ fontSize: 28, fontWeight: 900, color: "#1C2233", margin: "0 0 8px" }}>Shopping Cart</h1>
            <div style={{ height: 3, background: "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#3D6FD4)", borderRadius: 2, maxWidth: 120, marginBottom: 28 }} />

            {cart.length === 0 ? (
                <div style={{ textAlign: "center", padding: 80, fontFamily: "sans-serif" }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>🛒</div>
                    <p style={{ color: "#718096", fontSize: 16 }}>Your cart is empty.</p>
                    <Link to="/shop" style={{ display: "inline-block", marginTop: 16, padding: "10px 24px", background: "#1C2233", color: "white", borderRadius: 8, textDecoration: "none", fontWeight: 700, fontFamily: "sans-serif" }}>
                        Browse Books
                    </Link>
                </div>
            ) : (
                <div style={{ display: "flex", gap: 32, flexWrap: "wrap", alignItems: "flex-start" }}>
                    {/* Items */}
                    <div style={{ flex: 1, minWidth: 300 }}>
                        {cart.map(item => {
                            const color = SPINE_COLORS[item.id % SPINE_COLORS.length];
                            const coverUrl = item.cover_image_url;
                            return (
                                <div key={item.id} style={{ display: "flex", gap: 16, padding: "16px 0", borderBottom: "1px solid #f0f4f8", alignItems: "center" }}>
                                    {/* Mini book */}
                                    <div style={{ 
                                        width: 48, 
                                        height: 64, 
                                        background: color, 
                                        borderRadius: "2px 6px 6px 2px", 
                                        flexShrink: 0, 
                                        boxShadow: "2px 2px 8px rgba(0,0,0,.15)",
                                        overflow: "hidden", // Ensures image stays within the "book" shape
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center"
                                    }}>
                                        {coverUrl ? (
                                            <img 
                                                src={coverUrl} 
                                                alt={item.title} 
                                                style={{ width: "100%", height: "100%", objectFit: "cover" }} 
                                            />
                                        ) : (
                                            /* Fallback to your original look if no image */
                                            <div style={{ fontSize: 8, color: "white", fontWeight: 900, textAlign: "center", padding: 4 }}>
                                                {item.title.substring(0, 5)}...
                                            </div>
                                        )}
                                    </div>
                                    
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700, fontSize: 14, color: "#1C2233", fontFamily: "Georgia, serif" }}>{item.title}</div>
                                        <div style={{ fontSize: 12, color: "#718096", fontStyle: "italic" }}>{item.author || ""}</div>
                                        <div style={{ color: "#F07A1A", fontWeight: 700, marginTop: 4, fontFamily: "sans-serif" }}>${parseFloat(item.price||0).toFixed(2)}</div>
                                    </div>

                                    {/* Qty */}
                                    <div style={{ display: "flex", alignItems: "center", border: "1px solid #e2e8f0", borderRadius: 6, overflow: "hidden", fontFamily: "sans-serif" }}>
                                        <button onClick={() => updateQty(item.id, item.qty - 1)} style={{ padding: "5px 10px", background: "none", border: "none", cursor: "pointer", color: "#4a5568" }}>−</button>
                                        <span style={{ padding: "5px 8px", fontWeight: 700, fontSize: 14 }}>{item.qty}</span>
                                        <button onClick={() => updateQty(item.id, item.qty + 1)} style={{ padding: "5px 10px", background: "none", border: "none", cursor: "pointer", color: "#4a5568" }}>+</button>
                                    </div>

                                    <div style={{ fontWeight: 800, fontSize: 14, minWidth: 60, textAlign: "right", fontFamily: "sans-serif" }}>
                                        ${(parseFloat(item.price||0) * item.qty).toFixed(2)}
                                    </div>

                                    <button onClick={() => removeItem(item.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#fc8181", fontSize: 16, padding: 4 }}>✕</button>
                                </div>
                            );
                        })}

                        <Link to="/shop" style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 16, color: "#718096", textDecoration: "none", fontSize: 13, fontFamily: "sans-serif" }}>
                            ← Continue Shopping
                        </Link>
                    </div>

                    {/* Order summary */}
                    <div style={{ width: 280, background: "white", borderRadius: 12, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,.08)", flexShrink: 0, fontFamily: "sans-serif" }}>
                        <h2 style={{ fontSize: 16, fontWeight: 800, color: "#1C2233", margin: "0 0 16px" }}>Order Summary</h2>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#718096", marginBottom: 8 }}>
                            <span>{cart.reduce((s, i) => s + i.qty, 0)} item(s)</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#718096", marginBottom: 16 }}>
                            <span>Shipping</span>
                            <span style={{ color: "#48bb78", fontWeight: 600 }}>{subtotal >= 50 ? "FREE" : "$1.38"}</span>
                        </div>
                        <div style={{ height: 1, background: "#f0f4f8", marginBottom: 14 }} />
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800, color: "#1C2233", marginBottom: 20 }}>
                            <span>Total</span>
                            <span>${(subtotal + (subtotal >= 50 ? 0 : 1.38)).toFixed(2)}</span>
                        </div>
                        <button onClick={() => navigate('/shop/checkout')} style={{
                            width: "100%", padding: "12px 0", background: "#F07A1A", color: "white",
                            border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer", fontSize: 15,
                        }}>
                            Proceed to Checkout →
                        </button>
                        {subtotal < 50 && (
                            <p style={{ fontSize: 11, color: "#a0aec0", textAlign: "center", marginTop: 10 }}>
                                Add ${(50 - subtotal).toFixed(2)} more for free shipping!
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../../axios/axios-client';

const BRAND = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";
const API_BASE = import.meta.env.VITE_API_BASE_URL;

const STATUS = {
    delivered:  { bg:"#f0fff4", text:"#276749", dot:"#48bb78",  label:"Delivered"  },
    processing: { bg:"#fffbeb", text:"#92400e", dot:"#f6ad55",  label:"Processing" },
    shipped:    { bg:"#ebf8ff", text:"#1a365d", dot:"#63b3ed",  label:"Shipped"    },
    cancelled:  { bg:"#fff5f5", text:"#742a2a", dot:"#fc8181",  label:"Cancelled"  },
    pending:    { bg:"#faf5ff", text:"#44337a", dot:"#9f7aea",  label:"Pending"    },
    completed:  { bg:"#f0fff4", text:"#276749", dot:"#48bb78",  label:"Completed"  },
};

const STEPS = ["pending", "processing", "shipped", "delivered"];

function Badge({ status }) {
    const s = status?.toLowerCase() || "pending";
    const c = STATUS[s] || STATUS.pending;
    return (
        <span style={{
            display:"inline-flex", alignItems:"center", gap:5,
            background:c.bg, color:c.text,
            padding:"4px 12px", borderRadius:20,
            fontSize:12, fontWeight:700, textTransform:"capitalize",
        }}>
            <span style={{ width:7, height:7, borderRadius:"50%", background:c.dot, flexShrink:0 }}/>
            {c.label}
        </span>
    );
}

function ProgressTracker({ status }) {
    if (status === "cancelled") return (
        <div style={{ background:"#fff5f5", border:"1px solid #fc8181", borderRadius:10, padding:"10px 16px", fontSize:13, color:"#c53030", fontFamily:"sans-serif" }}>
            ❌ This order was cancelled.
        </div>
    );
    const cur = STEPS.indexOf(status?.toLowerCase() || "pending");
    const icons = ["🕐","⚙️","🚚","✅"];
    return (
        <div style={{ background:"white", borderRadius:12, padding:"18px 20px", border:"1px solid #f0f4f8" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", position:"relative" }}>
                <div style={{ position:"absolute", top:"50%", left:0, right:0, height:3, background:"#e2e8f0", transform:"translateY(-50%)", zIndex:0 }}/>
                <div style={{ position:"absolute", top:"50%", left:0, height:3, background:"linear-gradient(90deg,#F5C518,#F07A1A)", transform:"translateY(-50%)", zIndex:1, width:`${(cur/(STEPS.length-1))*100}%`, transition:"width .5s" }}/>
                {STEPS.map((step, i) => (
                    <div key={step} style={{ display:"flex", flexDirection:"column", alignItems:"center", position:"relative", zIndex:2 }}>
                        <div style={{
                            width:36, height:36, borderRadius:"50%",
                            background: i <= cur ? (i < cur ? "#F07A1A" : "#F5C518") : "white",
                            border: i <= cur ? "none" : "2px solid #e2e8f0",
                            display:"flex", alignItems:"center", justifyContent:"center",
                            fontSize: i <= cur ? 16 : 14,
                            boxShadow: i === cur ? "0 0 0 4px #F5C51833" : "none",
                            transition:"all .3s",
                        }}>
                            {i < cur ? "✓" : icons[i]}
                        </div>
                        <div style={{ marginTop:6, fontSize:10, fontWeight: i<=cur?700:400, color: i<=cur?"#1C2233":"#a0aec0", textTransform:"capitalize", fontFamily:"sans-serif" }}>
                            {step}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function OrderCard({ order, expanded, onToggle }) {
    const items    = order.items || order.order_items || [];
    const total    = parseFloat(order.total_amount || order.total || 0);
    const subtotal = parseFloat(order.subtotal || 0);
    const shipping = parseFloat(order.shipping_fee || 0);
    const discount = parseFloat(order.discount_amount || 0);
    const date     = order.order_date || order.created_at;
    const dateStr  = date ? new Date(date).toLocaleDateString('en-US',{ year:'numeric', month:'short', day:'numeric' }) : '—';
    const timeStr  = date ? new Date(date).toLocaleTimeString('en-US',{ hour:'2-digit', minute:'2-digit' }) : '';
    const status   = order.status?.toLowerCase() || "pending";
    const sc       = STATUS[status] || STATUS.pending;

    return (
        <div style={{ background:"white", borderRadius:16, overflow:"hidden", boxShadow:"0 2px 16px rgba(0,0,0,.07)", border:"1px solid #f0f4f8", transition:"box-shadow .2s" }}>

            {/* ── Header ── */}
            <div onClick={onToggle} style={{ display:"flex", alignItems:"center", gap:14, padding:"16px 22px", cursor:"pointer", flexWrap:"wrap", borderBottom: expanded ? "1px solid #f0f4f8" : "none" }}>
                {/* Color accent bar */}
                <div style={{ width:4, height:44, borderRadius:4, background:sc.dot, flexShrink:0 }}/>

                <div style={{ flex:1, minWidth:130 }}>
                    <div style={{ fontWeight:800, color:"#5B4FCF", fontSize:14, fontFamily:"sans-serif" }}>
                        {order.order_number || `#${order.id}`}
                    </div>
                    <div style={{ color:"#a0aec0", fontSize:11, marginTop:2, fontFamily:"sans-serif" }}>
                        {dateStr}{timeStr ? ` · ${timeStr}` : ''}
                    </div>
                </div>

                <div style={{ fontSize:12, color:"#718096", fontFamily:"sans-serif", flexShrink:0 }}>
                    {items.length > 0 ? `📚 ${items.length} book${items.length!==1?'s':''}` : <span style={{ color:"#cbd5e0" }}>—</span>}
                </div>

                <Badge status={status}/>

                <span style={{
                    fontSize:11, fontWeight:700, padding:"3px 8px", borderRadius:10, flexShrink:0,
                    color: order.payment_status==='paid'?"#276749":"#92400e",
                    background: order.payment_status==='paid'?"#f0fff4":"#fffbeb",
                }}>
                    {order.payment_status==='paid'?"✅ Paid":"💰 Unpaid"}
                </span>

                <div style={{ fontWeight:900, fontSize:17, color:"#F07A1A", flexShrink:0, fontFamily:"sans-serif" }}>
                    ${total.toFixed(2)}
                </div>

                <div style={{ fontSize:11, color:"#a0aec0", transform: expanded?"rotate(180deg)":"rotate(0)", transition:"transform .2s", flexShrink:0 }}>▼</div>
            </div>

            {/* ── Expanded body ── */}
            {expanded && (
                <div style={{ padding:"20px 22px" }}>

                    {/* Progress tracker */}
                    <div style={{ marginBottom:20 }}>
                        <div style={{ fontSize:11, fontWeight:700, color:"#a0aec0", letterSpacing:".6px", marginBottom:10, fontFamily:"sans-serif" }}>ORDER STATUS</div>
                        <ProgressTracker status={status}/>
                    </div>

                    {/* Items */}
                    {items.length > 0 && (
                        <div style={{ marginBottom:20 }}>
                            <div style={{ fontSize:11, fontWeight:700, color:"#a0aec0", letterSpacing:".6px", marginBottom:10, fontFamily:"sans-serif" }}>ITEMS ORDERED</div>
                            <div style={{ border:"1px solid #f0f4f8", borderRadius:10, overflow:"hidden" }}>
                                {items.map((item, i) => {
                                    const cover = item.book?.cover_image_url || null;
                                    const COLORS = ["#F5C518","#F07A1A","#1ABFAA","#29B6D8","#3D6FD4","#5B4FCF"];
                                    const color  = COLORS[(item.book_id||i) % COLORS.length];
                                    return (
                                        <div key={i} style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 16px", borderBottom: i < items.length-1?"1px solid #f7fafc":"none", fontFamily:"sans-serif" }}>
                                            {/* Mini cover */}
                                            <div style={{ width:38, height:52, borderRadius:4, overflow:"hidden", flexShrink:0, background:`linear-gradient(135deg,${color}33,${color}66)`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                                                {cover
                                                    ? <img src={cover} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                                                    : <span style={{ fontSize:16 }}>📚</span>
                                                }
                                            </div>
                                            <div style={{ flex:1 }}>
                                                <div style={{ fontWeight:700, fontSize:13, color:"#1C2233", fontFamily:"Georgia,serif" }}>
                                                    {item.book?.title || `Book #${item.book_id}`}
                                                </div>
                                                {item.book?.author && <div style={{ fontSize:11, color:"#a0aec0", marginTop:2, fontStyle:"italic" }}>{item.book.author}</div>}
                                            </div>
                                            <div style={{ textAlign:"right", flexShrink:0 }}>
                                                <div style={{ fontSize:12, color:"#718096" }}>×{item.quantity}</div>
                                                <div style={{ fontSize:13, fontWeight:700, color:"#F07A1A" }}>${parseFloat(item.price||0).toFixed(2)}</div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Summary + delivery 2-col */}
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
                        {/* Cost summary */}
                        <div style={{ background:"#f7fafc", borderRadius:10, padding:"14px 16px", fontFamily:"sans-serif", fontSize:13 }}>
                            <div style={{ fontSize:11, fontWeight:700, color:"#a0aec0", letterSpacing:".6px", marginBottom:10 }}>COST SUMMARY</div>
                            {subtotal > 0 && (
                                <div style={{ display:"flex", justifyContent:"space-between", color:"#718096", marginBottom:5 }}>
                                    <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
                                </div>
                            )}
                            {shipping > 0 && (
                                <div style={{ display:"flex", justifyContent:"space-between", color:"#718096", marginBottom:5 }}>
                                    <span>Shipping</span><span>${shipping.toFixed(2)}</span>
                                </div>
                            )}
                            {discount > 0 && (
                                <div style={{ display:"flex", justifyContent:"space-between", color:"#48bb78", marginBottom:5 }}>
                                    <span>Discount</span><span>-${discount.toFixed(2)}</span>
                                </div>
                            )}
                            <div style={{ display:"flex", justifyContent:"space-between", fontWeight:800, color:"#1C2233", borderTop:"1px solid #e2e8f0", paddingTop:8, marginTop:4 }}>
                                <span>Total</span><span style={{ color:"#F07A1A" }}>${total.toFixed(2)}</span>
                            </div>
                            {order.payment_method && (
                                <div style={{ marginTop:6, fontSize:11, color:"#a0aec0" }}>
                                    via {order.payment_method}
                                </div>
                            )}
                        </div>

                        {/* Delivery */}
                        <div style={{ background:"#f7fafc", borderRadius:10, padding:"14px 16px", fontFamily:"sans-serif", fontSize:13 }}>
                            <div style={{ fontSize:11, fontWeight:700, color:"#a0aec0", letterSpacing:".6px", marginBottom:10 }}>DELIVERY INFO</div>
                            {order.address
                                ? <div style={{ color:"#4a5568", marginBottom:5 }}>📍 {order.address}</div>
                                : <div style={{ color:"#cbd5e0", fontSize:12 }}>No address</div>
                            }
                            {order.phone && <div style={{ color:"#4a5568", marginBottom:5 }}>📞 {order.phone}</div>}
                            {order.notes && (
                                <div style={{ color:"#718096", fontStyle:"italic", fontSize:12 }}>
                                    💬 "{order.notes}"
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function MyOrders() {
    const [orders,   setOrders]   = useState([]);
    const [loading,  setLoading]  = useState(true);
    const [expanded, setExpanded] = useState(null);
    const [filter,   setFilter]   = useState('');
    const [search,   setSearch]   = useState('');

    useEffect(() => {
        axiosClient.get('/me/orders')
            .then(res => {
                const d = res.data;
                // Handle { success:true, data:{data:[...]} } paginated or plain array
                const list = Array.isArray(d) ? d
                    : Array.isArray(d?.data) ? d.data
                    : Array.isArray(d?.data?.data) ? d.data.data
                    : [];
                setOrders(list);
            })
            .finally(() => setLoading(false));
    }, []);

    const toggle = id => setExpanded(e => e === id ? null : id);

    // Stats
    const totalOrders = orders.length;
    const totalSpent  = orders.reduce((s,o) => s + parseFloat(o.total_amount||0), 0);
    const pending     = orders.filter(o => !o.status || o.status==='pending').length;
    const delivered   = orders.filter(o => o.status==='delivered'||o.status==='completed').length;

    // Filter + search
    const filtered = orders.filter(o => {
        const matchFilter = !filter || (o.status||'pending') === filter;
        const matchSearch = !search
            || (o.order_number||'').toLowerCase().includes(search.toLowerCase())
            || (o.items||[]).some(i => i.book?.title?.toLowerCase().includes(search.toLowerCase()));
        return matchFilter && matchSearch;
    });

    return (
        <div style={{ maxWidth:900, margin:"0 auto", padding:"40px 24px", fontFamily:"sans-serif" }}>

            {/* Header */}
            <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", flexWrap:"wrap", gap:12, marginBottom:6 }}>
                <div>
                    <h1 style={{ fontSize:28, fontWeight:900, color:"#1C2233", margin:0, fontFamily:"Georgia,serif" }}>Order History</h1>
                    <p style={{ color:"#a0aec0", fontSize:13, margin:"4px 0 0" }}>All your purchases in one place</p>
                </div>
                <Link to="/shop/books" style={{ padding:"9px 20px", background:"#F07A1A", color:"white", borderRadius:8, textDecoration:"none", fontWeight:700, fontSize:13 }}>
                    + Shop More
                </Link>
            </div>
            <div style={{ height:3, background:BRAND, borderRadius:2, maxWidth:140, marginBottom:28 }}/>

            {/* Stats */}
            {!loading && totalOrders > 0 && (
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))", gap:12, marginBottom:24 }}>
                    {[
                        ["📦","Total Orders",   totalOrders,              "#3D6FD4"],
                        ["💰","Total Spent",    `$${totalSpent.toFixed(2)}`,"#F07A1A"],
                        ["🕐","Pending",        pending,                   "#9f7aea"],
                        ["✅","Delivered",      delivered,                 "#48bb78"],
                    ].map(([icon,label,val,color]) => (
                        <div key={label} style={{ background:"white", borderRadius:12, padding:"16px 18px", boxShadow:"0 1px 8px rgba(0,0,0,.06)", borderLeft:`4px solid ${color}` }}>
                            <div style={{ fontSize:22, marginBottom:6 }}>{icon}</div>
                            <div style={{ fontSize:22, fontWeight:900, color:"#1C2233" }}>{val}</div>
                            <div style={{ fontSize:11, color:"#718096", marginTop:2 }}>{label}</div>
                        </div>
                    ))}
                </div>
            )}

            {/* Search + filter */}
            {!loading && totalOrders > 0 && (
                <div style={{ display:"flex", gap:10, marginBottom:20, flexWrap:"wrap", alignItems:"center" }}>
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by order # or book title…"
                        style={{ flex:1, minWidth:200, padding:"8px 14px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, outline:"none" }}
                    />
                    <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                        {[["All",""],["Pending","pending"],["Processing","processing"],["Shipped","shipped"],["Delivered","delivered"],["Cancelled","cancelled"]].map(([label,val]) => (
                            <button key={val} onClick={() => setFilter(val)} style={{
                                padding:"7px 14px", borderRadius:20, border:"none",
                                background: filter===val ? "#1C2233" : "#f0f4f8",
                                color: filter===val ? "white" : "#4a5568",
                                fontWeight: filter===val ? 700 : 400,
                                cursor:"pointer", fontSize:12,
                            }}>
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Content */}
            {loading ? (
                <div style={{ textAlign:"center", padding:80 }}>
                    <div style={{ fontSize:36, marginBottom:12 }}>⏳</div>
                    <div style={{ color:"#a0aec0", fontSize:14 }}>Loading your orders…</div>
                </div>
            ) : filtered.length === 0 ? (
                <div style={{ textAlign:"center", padding:80 }}>
                    <div style={{ fontSize:56, marginBottom:16 }}>📦</div>
                    <h2 style={{ fontSize:20, fontWeight:700, color:"#1C2233", margin:"0 0 8px", fontFamily:"Georgia,serif" }}>
                        {totalOrders === 0 ? "No orders yet" : "No orders found"}
                    </h2>
                    <p style={{ color:"#718096", fontSize:14, margin:"0 0 24px" }}>
                        {totalOrders === 0 ? "Start shopping to see your order history here." : "Try adjusting your search or filter."}
                    </p>
                    {totalOrders === 0 && (
                        <Link to="/shop/books" style={{ display:"inline-block", padding:"11px 28px", background:"#F07A1A", color:"white", borderRadius:8, textDecoration:"none", fontWeight:700, fontSize:14 }}>
                            Browse Books
                        </Link>
                    )}
                </div>
            ) : (
                <>
                    <div style={{ fontSize:12, color:"#a0aec0", marginBottom:12 }}>
                        {filtered.length} order{filtered.length!==1?'s':''} {filter?`· ${filter}`:''}
                    </div>
                    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                        {filtered.map(o => (
                            <OrderCard
                                key={o.id}
                                order={o}
                                expanded={expanded === o.id}
                                onToggle={() => toggle(o.id)}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

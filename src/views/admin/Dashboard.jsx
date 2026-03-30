import { useEffect, useState } from 'react';
import axiosClient from '../../axios/axios-client';

const BRAND = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";
const AVATAR_COLORS = ["#F5C518","#F07A1A","#1ABFAA","#3D6FD4","#5B4FCF","#29B6D8"];

const STATUS_COLORS = {
    delivered:  { bg:"#f0fff4", text:"#276749", dot:"#48bb78" },
    processing: { bg:"#fffbeb", text:"#92400e", dot:"#f6ad55" },
    shipped:    { bg:"#ebf8ff", text:"#1a365d", dot:"#63b3ed" },
    cancelled:  { bg:"#fff5f5", text:"#742a2a", dot:"#fc8181" },
    pending:    { bg:"#faf5ff", text:"#44337a", dot:"#9f7aea" },
};

// Safely extract array from any API response shape (plain, wrapped, or paginated)
const extractList = (res) => {
    const d = res.data;
    if (Array.isArray(d))           return d;
    if (Array.isArray(d?.data))     return d.data;
    if (Array.isArray(d?.data?.data)) return d.data.data;
    return [];
};

// Safely extract total count
const extractTotal = (res, list) => {
    const d = res.data;
    return d?.total ?? d?.data?.total ?? list.length;
};

function StatCard({ icon, label, value, color }) {
    return (
        <div style={{ background:"white", borderRadius:12, padding:"20px 22px", boxShadow:"0 1px 8px rgba(0,0,0,.06)", borderLeft:`4px solid ${color}`, flex:1, minWidth:160 }}>
            <div style={{ fontSize:24, marginBottom:8 }}>{icon}</div>
            <div style={{ fontSize:28, fontWeight:800, color:"#1C2233" }}>{value}</div>
            <div style={{ fontSize:12, color:"#718096", marginTop:2 }}>{label}</div>
        </div>
    );
}

function Badge({ status }) {
    const c = STATUS_COLORS[status] || STATUS_COLORS.pending;
    return (
        <span style={{ display:"inline-flex", alignItems:"center", gap:5, background:c.bg, color:c.text, padding:"3px 10px", borderRadius:20, fontSize:12, fontWeight:600, textTransform:"capitalize" }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:c.dot, display:"inline-block" }}/>{status}
        </span>
    );
}

export default function Dashboard() {
    const [stats,   setStats]   = useState({ books:0, users:0, orders:0, revenue:0 });
    const [orders,  setOrders]  = useState([]);
    const [books,   setBooks]   = useState([]);
    const [users,   setUsers]   = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error,   setError]   = useState(null);

    useEffect(() => {
        Promise.all([
            axiosClient.get('/admin/orders'),
            axiosClient.get('/books'),
            axiosClient.get('/admin/users'),
            axiosClient.get('/categories'),
        ])
        .then(([ordersRes, booksRes, usersRes, catsRes]) => {
            const allOrders = extractList(ordersRes);
            const allBooks  = extractList(booksRes);
            const allUsers  = extractList(usersRes);
            const allCats   = extractList(catsRes);

            const userTotal  = extractTotal(usersRes,  allUsers);
            const orderTotal = extractTotal(ordersRes, allOrders);
            const bookTotal  = extractTotal(booksRes,  allBooks);

            const revenue = allOrders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);

            // Build category map: id → name, and count books per category
            const catMap = {};
            allCats.forEach(c => { catMap[c.id] = { name: c.name, count: 0 }; });
            allBooks.forEach(b => {
                if (b.category_id && catMap[b.category_id]) catMap[b.category_id].count++;
            });

            // Attach category name to each book
            const booksWithCat = allBooks.map(b => ({
                ...b,
                _categoryName: b.category?.name || catMap[b.category_id]?.name || null,
            }));

            setStats({ books: bookTotal, users: userTotal, orders: orderTotal, revenue: revenue.toFixed(2) });
            setOrders(allOrders.slice(0, 5));
            setBooks(booksWithCat.slice(0, 5));
            setUsers(allUsers.slice(0, 6));
            setCategories(Object.entries(catMap).map(([id, v]) => ({ id, name: v.name, count: v.count })));
        })
        .catch(e => setError(e.response?.data?.message || "Failed to load dashboard data."))
        .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:300, fontFamily:"sans-serif" }}>
            <div style={{ color:"#718096", fontSize:16 }}>Loading dashboard…</div>
        </div>
    );

    if (error) return (
        <div style={{ background:"#fff5f5", border:"1px solid #fc8181", borderRadius:8, padding:"16px 20px", color:"#c53030", fontFamily:"sans-serif" }}>
            ⚠️ {error}
        </div>
    );

    return (
        <div style={{ fontFamily:"'Segoe UI', sans-serif" }}>
            <div style={{ marginBottom:24 }}>
                <h1 style={{ fontSize:24, fontWeight:800, color:"#1C2233", margin:0 }}>Dashboard</h1>
                <p style={{ color:"#718096", fontSize:14, margin:"4px 0 0" }}>
                    {new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}
                </p>
                <div style={{ height:3, background:BRAND, borderRadius:2, marginTop:12, maxWidth:120 }} />
            </div>

            {/* Stat cards */}
            <div style={{ display:"flex", gap:16, flexWrap:"wrap", marginBottom:28 }}>
                <StatCard icon="📚" label="Total Books"   value={stats.books}         color="#F5C518" />
                <StatCard icon="👤" label="Total Users"   value={stats.users}         color="#1ABFAA" />
                <StatCard icon="📦" label="Total Orders"  value={stats.orders}        color="#3D6FD4" />
                <StatCard icon="💰" label="Total Revenue" value={`$${stats.revenue}`} color="#F07A1A" />
            </div>

            {/* Recent Orders */}
            <div style={{ background:"white", borderRadius:12, padding:20, boxShadow:"0 1px 8px rgba(0,0,0,.06)", marginBottom:20 }}>
                <h2 style={{ fontSize:16, fontWeight:700, color:"#1C2233", margin:"0 0 16px" }}>Recent Orders</h2>
                {orders.length === 0 ? (
                    <div style={{ color:"#a0aec0", textAlign:"center", padding:30, fontSize:14 }}>No orders yet</div>
                ) : (
                    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                        <thead>
                            <tr style={{ borderBottom:"2px solid #f7fafc" }}>
                                {["Order #","Customer","Total","Status","Payment"].map(h=>(
                                    <th key={h} style={{ textAlign:"left", padding:"6px 10px", color:"#718096", fontWeight:600, fontSize:12 }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map(o => (
                                <tr key={o.id} style={{ borderBottom:"1px solid #f7fafc" }}>
                                    <td style={{ padding:"10px", color:"#5B4FCF", fontWeight:600, fontSize:12 }}>{o.order_number || `#${o.id}`}</td>
                                    <td style={{ padding:"10px" }}>{o.user?.name || "—"}</td>
                                    <td style={{ padding:"10px", fontWeight:700, color:"#F07A1A" }}>${parseFloat(o.total_amount||0).toFixed(2)}</td>
                                    <td style={{ padding:"10px" }}><Badge status={o.status || "pending"} /></td>
                                    <td style={{ padding:"10px" }}>
                                        <span style={{ fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:10,
                                            color: o.payment_status==='paid'?"#276749":"#742a2a",
                                            background: o.payment_status==='paid'?"#f0fff4":"#fff5f5"
                                        }}>
                                            {o.payment_status || "unpaid"}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>

                {/* Categories with book count */}
                <div style={{ background:"white", borderRadius:12, padding:20, boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                    <h2 style={{ fontSize:16, fontWeight:700, color:"#1C2233", margin:"0 0 16px" }}>Categories</h2>
                    {categories.length === 0 ? (
                        <div style={{ color:"#a0aec0", textAlign:"center", padding:30, fontSize:14 }}>No categories yet</div>
                    ) : (
                        categories.map((c, i) => (
                            <div key={c.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 0", borderBottom: i < categories.length-1 ? "1px solid #f7fafc":"none" }}>
                                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                                    <div style={{ width:8, height:8, borderRadius:"50%", background:["#F5C518","#F07A1A","#1ABFAA","#3D6FD4","#5B4FCF"][i%5], flexShrink:0 }} />
                                    <span style={{ fontSize:13, fontWeight:600, color:"#1C2233" }}>{c.name}</span>
                                </div>
                                <span style={{ fontSize:12, fontWeight:700, background:"#f7fafc", color:"#718096", padding:"2px 10px", borderRadius:10 }}>
                                    {c.count} book{c.count !== 1 ? "s" : ""}
                                </span>
                            </div>
                        ))
                    )}
                </div>

                {/* Recent Users */}
                <div style={{ background:"white", borderRadius:12, padding:20, boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                    <h2 style={{ fontSize:16, fontWeight:700, color:"#1C2233", margin:"0 0 16px" }}>Recent Users</h2>
                    {users.length === 0 ? (
                        <div style={{ color:"#a0aec0", textAlign:"center", padding:30, fontSize:14 }}>No users yet</div>
                    ) : (
                        users.map((u, i) => (
                            <div key={u.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"8px 0", borderBottom: i < users.length-1 ? "1px solid #f7fafc":"none" }}>
                                <div style={{
                                    width:36, height:36, borderRadius:"50%", flexShrink:0,
                                    background: AVATAR_COLORS[(u.name?.charCodeAt(0)||0) % AVATAR_COLORS.length],
                                    display:"flex", alignItems:"center", justifyContent:"center",
                                    color:"white", fontWeight:800, fontSize:14,
                                }}>
                                    {(u.name || "U")[0].toUpperCase()}
                                </div>
                                <div style={{ flex:1, minWidth:0 }}>
                                    <div style={{ fontWeight:600, fontSize:13, color:"#1C2233", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{u.name}</div>
                                    <div style={{ fontSize:11, color:"#a0aec0", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{u.email}</div>
                                </div>
                                <span style={{ fontSize:11, fontWeight:700, textTransform:"capitalize", padding:"2px 8px", borderRadius:10, flexShrink:0,
                                    color: u.role==='admin'?"#5B4FCF":"#3D6FD4",
                                    background: u.role==='admin'?"#faf5ff":"#ebf8ff"
                                }}>
                                    {u.role || "user"}
                                </span>
                            </div>
                        ))
                    )}
                </div>

                {/* Recent Books */}
                <div style={{ background:"white", borderRadius:12, padding:20, boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                    <h2 style={{ fontSize:16, fontWeight:700, color:"#1C2233", margin:"0 0 16px" }}>Recent Books</h2>
                    {books.length === 0 ? (
                        <div style={{ color:"#a0aec0", textAlign:"center", padding:30, fontSize:14 }}>No books yet</div>
                    ) : (
                        books.map((b, i) => (
                            <div key={b.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"8px 0", borderBottom: i < books.length-1 ? "1px solid #f7fafc":"none" }}>
                                <div style={{ width:36, height:50, borderRadius:4, flexShrink:0, background:["#F5C518","#F07A1A","#1ABFAA","#3D6FD4","#5B4FCF"][i%5], display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>
                                    📚
                                </div>
                                <div style={{ flex:1, minWidth:0 }}>
                                    <div style={{ fontWeight:600, fontSize:13, color:"#1C2233", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.title}</div>
                                    <div style={{ fontSize:11, color:"#a0aec0" }}>{b._categoryName || b.author || "No category"}</div>
                                </div>
                                <div style={{ fontWeight:700, color:"#F07A1A", fontSize:13, flexShrink:0 }}>${parseFloat(b.price||0).toFixed(2)}</div>
                            </div>
                        ))
                    )}
                </div>

            </div>
        </div>
    );
}

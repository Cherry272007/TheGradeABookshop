import { useEffect, useState } from 'react';
import axiosClient from '../../axios/axios-client';

const BRAND = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";
const STATUS_OPTS  = ["pending","processing","shipped","delivered","cancelled"];

const STATUS_COLORS = {
    delivered:  { bg:"#f0fff4", text:"#276749", dot:"#48bb78" },
    processing: { bg:"#fffbeb", text:"#92400e", dot:"#f6ad55" },
    shipped:    { bg:"#ebf8ff", text:"#1a365d", dot:"#63b3ed" },
    cancelled:  { bg:"#fff5f5", text:"#742a2a", dot:"#fc8181" },
    pending:    { bg:"#faf5ff", text:"#44337a", dot:"#9f7aea" },
};

function Badge({ status }) {
    const c = STATUS_COLORS[status] || STATUS_COLORS.pending;
    return (
        <span style={{ display:"inline-flex", alignItems:"center", gap:5, background:c.bg, color:c.text, padding:"3px 10px", borderRadius:20, fontSize:12, fontWeight:600, textTransform:"capitalize" }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:c.dot, display:"inline-block" }}/>{status}
        </span>
    );
}

function Modal({ title, onClose, children }) {
    return (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.45)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:20 }}>
            <div style={{ background:"white", borderRadius:12, padding:28, width:"100%", maxWidth:520, boxShadow:"0 20px 60px rgba(0,0,0,.3)", maxHeight:"90vh", overflowY:"auto" }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
                    <h2 style={{ margin:0, fontSize:18, fontWeight:800 }}>{title}</h2>
                    <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"#718096" }}>✕</button>
                </div>
                {children}
            </div>
        </div>
    );
}

function InfoRow({ label, value }) {
    return value ? (
        <div style={{ display:"flex", gap:8, marginBottom:6, fontSize:13 }}>
            <span style={{ color:"#718096", minWidth:130 }}>{label}</span>
            <span style={{ color:"#1C2233", fontWeight:600 }}>{value}</span>
        </div>
    ) : null;
}

export default function Orders() {
    const [orders,    setOrders]    = useState([]);
    const [loading,   setLoading]   = useState(true);
    const [selected,  setSelected]  = useState(null);
    const [modal,     setModal]     = useState(null);
    const [newStatus, setNewStatus] = useState('');
    const [filter,    setFilter]    = useState('');

    const load = () => {
        setLoading(true);
        axiosClient.get('/admin/orders')
            .then(res => {
                const d = res.data;
                const list = Array.isArray(d) ? d
                    : Array.isArray(d?.data) ? d.data
                    : Array.isArray(d?.data?.data) ? d.data.data
                    : [];
                setOrders(list);
            })
            .finally(() => setLoading(false));
    };
    useEffect(load, []);

    const openStatus = (o) => { setSelected(o); setNewStatus(o.status||'pending'); setModal('status'); };
    const openDetail = (o) => { setSelected(o); setModal('detail'); };

    const saveStatus = () => {
        axiosClient.patch(`/admin/orders/${selected.id}/status`, { status: newStatus })
            .then(() => { setModal(null); load(); });
    };

    const filtered = filter ? orders.filter(o => (o.status||"pending") === filter) : orders;

    return (
        <div style={{ fontFamily:"'Segoe UI', sans-serif" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:22 }}>
                <div>
                    <h1 style={{ fontSize:22, fontWeight:800, color:"#1C2233", margin:0 }}>Orders</h1>
                    <div style={{ height:3, background:BRAND, borderRadius:2, marginTop:8, maxWidth:80 }} />
                </div>
                <select value={filter} onChange={e=>setFilter(e.target.value)}
                    style={{ padding:"8px 14px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, color:"#4a5568" }}>
                    <option value="">All Statuses</option>
                    {STATUS_OPTS.map(s=><option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                </select>
            </div>

            {loading ? <div style={{ textAlign:"center", padding:60, color:"#a0aec0" }}>Loading…</div> : (
                <div style={{ background:"white", borderRadius:12, boxShadow:"0 1px 8px rgba(0,0,0,.06)", overflow:"hidden" }}>
                    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                        <thead>
                            <tr style={{ background:"#f7fafc", borderBottom:"2px solid #e2e8f0" }}>
                                {["Order #","Customer","Subtotal","Shipping","Total","Status","Payment","Actions"].map(h=>(
                                    <th key={h} style={{ textAlign:"left", padding:"10px 14px", color:"#718096", fontWeight:600, fontSize:12 }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length===0 && <tr><td colSpan={8} style={{ textAlign:"center", padding:40, color:"#a0aec0" }}>No orders</td></tr>}
                            {filtered.map(o=>(
                                <tr key={o.id} style={{ borderBottom:"1px solid #f7fafc" }}>
                                    <td style={{ padding:"10px 14px", fontWeight:700, color:"#5B4FCF", fontSize:12 }}>{o.order_number||`#${o.id}`}</td>
                                    <td style={{ padding:"10px 14px" }}>{o.user?.name||"—"}</td>
                                    <td style={{ padding:"10px 14px", color:"#718096" }}>${parseFloat(o.subtotal||0).toFixed(2)}</td>
                                    <td style={{ padding:"10px 14px", color:"#718096" }}>${parseFloat(o.shipping_fee||0).toFixed(2)}</td>
                                    <td style={{ padding:"10px 14px", fontWeight:700, color:"#F07A1A" }}>${parseFloat(o.total_amount||0).toFixed(2)}</td>
                                    <td style={{ padding:"10px 14px" }}><Badge status={o.status||"pending"}/></td>
                                    <td style={{ padding:"10px 14px" }}>
                                        <span style={{ fontSize:11, fontWeight:700, color: o.payment_status==='paid'?"#276749":"#742a2a", background: o.payment_status==='paid'?"#f0fff4":"#fff5f5", padding:"2px 8px", borderRadius:10, textTransform:"capitalize" }}>
                                            {o.payment_status||"unpaid"}
                                        </span>
                                    </td>
                                    <td style={{ padding:"10px 14px" }}>
                                        <div style={{ display:"flex", gap:6 }}>
                                            <button onClick={()=>openDetail(o)} style={{ padding:"5px 10px", background:"#f7fafc", border:"1px solid #e2e8f0", borderRadius:6, fontSize:12, cursor:"pointer", color:"#4a5568" }}>View</button>
                                            <button onClick={()=>openStatus(o)} style={{ padding:"5px 10px", background:"#3D6FD4", color:"white", border:"none", borderRadius:6, fontSize:12, cursor:"pointer", fontWeight:600 }}>Status</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {modal==='status' && selected && (
                <Modal title={`Update Status — ${selected.order_number||`#${selected.id}`}`} onClose={()=>setModal(null)}>
                    <div style={{ marginBottom:16 }}>
                        <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#4a5568", marginBottom:6 }}>New Status</label>
                        <select value={newStatus} onChange={e=>setNewStatus(e.target.value)}
                            style={{ width:"100%", padding:"9px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13 }}>
                            {STATUS_OPTS.map(s=><option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                        </select>
                    </div>
                    <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
                        <button onClick={()=>setModal(null)} style={{ padding:"7px 16px", background:"#e2e8f0", border:"none", borderRadius:6, cursor:"pointer", fontSize:13 }}>Cancel</button>
                        <button onClick={saveStatus} style={{ padding:"7px 16px", background:"#3D6FD4", color:"white", border:"none", borderRadius:6, cursor:"pointer", fontSize:13, fontWeight:700 }}>Update</button>
                    </div>
                </Modal>
            )}

            {modal==='detail' && selected && (
                <Modal title={selected.order_number||`Order #${selected.id}`} onClose={()=>setModal(null)}>
                    <InfoRow label="Customer"       value={selected.user?.name} />
                    <InfoRow label="Email"          value={selected.user?.email} />
                    <InfoRow label="Phone"          value={selected.phone} />
                    <InfoRow label="Address"        value={selected.address} />
                    <InfoRow label="Payment Method" value={selected.payment_method?.replace('_',' ')} />
                    <InfoRow label="Payment Status" value={selected.payment_status} />
                    <InfoRow label="Notes"          value={selected.notes} />
                    <div style={{ height:1, background:"#f0f4f8", margin:"12px 0" }} />
                    <InfoRow label="Subtotal"       value={`$${parseFloat(selected.subtotal||0).toFixed(2)}`} />
                    <InfoRow label="Shipping Fee"   value={`$${parseFloat(selected.shipping_fee||0).toFixed(2)}`} />
                    {parseFloat(selected.discount_amount||0)>0 && <InfoRow label="Discount" value={`-$${parseFloat(selected.discount_amount).toFixed(2)}`} />}
                    <InfoRow label="Total Amount"   value={`$${parseFloat(selected.total_amount||0).toFixed(2)}`} />

                    {(selected.items||selected.order_items||[]).length>0 && (
                        <>
                            <div style={{ height:1, background:"#f0f4f8", margin:"12px 0" }} />
                            <strong style={{ fontSize:13 }}>Items:</strong>
                            <div style={{ marginTop:8 }}>
                                {(selected.items||selected.order_items||[]).map((item,i)=>(
                                    <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid #f7fafc", fontSize:13 }}>
                                        <span>{item.book?.title||`Book #${item.book_id}`} × {item.quantity}</span>
                                        <span style={{ fontWeight:700 }}>${parseFloat(item.subtotal||(item.quantity*item.price)||0).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </Modal>
            )}
        </div>
    );
}

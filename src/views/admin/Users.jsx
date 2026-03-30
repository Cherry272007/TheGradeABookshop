import { useEffect, useState } from 'react';
import axiosClient from '../../axios/axios-client';

const BRAND    = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";
const API_BASE = import.meta.env.VITE_API_BASE_URL;

function Modal({ title, onClose, children }) {
    return (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.45)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:20 }}>
            <div style={{ background:"white", borderRadius:12, padding:28, width:"100%", maxWidth:480, boxShadow:"0 20px 60px rgba(0,0,0,.3)", maxHeight:"90vh", overflowY:"auto" }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
                    <h2 style={{ margin:0, fontSize:18, fontWeight:800 }}>{title}</h2>
                    <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"#718096" }}>✕</button>
                </div>
                {children}
            </div>
        </div>
    );
}

function Btn({ onClick, color, children }) {
    return (
        <button onClick={onClick} style={{ padding:"5px 12px", background:color, color:"white", border:"none", borderRadius:6, fontSize:12, fontWeight:600, cursor:"pointer" }}>
            {children}
        </button>
    );
}

function InfoRow({ label, value }) {
    return value ? (
        <div style={{ display:"flex", gap:8, marginBottom:8, fontSize:13 }}>
            <span style={{ color:"#718096", minWidth:110 }}>{label}</span>
            <span style={{ color:"#1C2233", fontWeight:600 }}>{value}</span>
        </div>
    ) : null;
}

const avatarColor = (name) => {
    const colors = ["#F5C518","#F07A1A","#1ABFAA","#3D6FD4","#5B4FCF","#29B6D8"];
    return colors[(name?.charCodeAt(0)||0) % colors.length];
};

export default function Users() {
    const [users,    setUsers]    = useState([]);
    const [loading,  setLoading]  = useState(true);
    const [modal,    setModal]    = useState(null);
    const [selected, setSelected] = useState(null);
    const [search,   setSearch]   = useState('');
    const [toast,    setToast]    = useState(null);

    const showToast = (msg, type='success') => {
        setToast({ msg, type });
        setTimeout(()=>setToast(null), 3000);
    };

    const load = () => {
        setLoading(true);
        axiosClient.get('/admin/users')
            .then(res => setUsers(res.data?.data || res.data || []))
            .catch(() => showToast("Failed to load users","error"))
            .finally(() => setLoading(false));
    };
    useEffect(load, []);

    const softDelete   = () => {
        axiosClient.delete(`/admin/users/${selected.id}`)
            .then(() => { setModal(null); load(); showToast("User deleted"); })
            .catch(e => showToast(e.response?.data?.message||"Delete failed","error"));
    };
    const restore      = (u) => {
        axiosClient.post(`/admin/users/${u.id}/restore`)
            .then(() => { load(); showToast("User restored!"); })
            .catch(() => showToast("Restore failed","error"));
    };
    const confirmForce = () => {
        axiosClient.delete(`/admin/users/${selected.id}/force`)
            .then(() => { setModal(null); load(); showToast("User permanently deleted"); })
            .catch(() => showToast("Force delete failed","error"));
    };

    const filtered = users.filter(u =>
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ fontFamily:"'Segoe UI', sans-serif" }}>

            {/* Toast */}
            {toast && (
                <div style={{
                    position:"fixed", top:20, right:24, zIndex:9999,
                    background: toast.type==='error'?"#c53030":"#276749",
                    color:"white", padding:"11px 18px", borderRadius:8, fontSize:13, fontWeight:600,
                    boxShadow:"0 4px 16px rgba(0,0,0,.2)"
                }}>
                    {toast.type==='error'?"⚠️":"✅"} {toast.msg}
                </div>
            )}

            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:22 }}>
                <div>
                    <h1 style={{ fontSize:22, fontWeight:800, color:"#1C2233", margin:0 }}>Users</h1>
                    <div style={{ height:3, background:BRAND, borderRadius:2, marginTop:8, maxWidth:80 }} />
                </div>
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search users…"
                    style={{ padding:"8px 14px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, width:220 }} />
            </div>

            {loading ? <div style={{ textAlign:"center", padding:60, color:"#a0aec0" }}>Loading…</div> : (
                <div style={{ background:"white", borderRadius:12, boxShadow:"0 1px 8px rgba(0,0,0,.06)", overflow:"hidden" }}>
                    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                        <thead>
                            <tr style={{ background:"#f7fafc", borderBottom:"2px solid #e2e8f0" }}>
                                {["User","Email","Phone","Role","Status","Actions"].map(h=>(
                                    <th key={h} style={{ textAlign:"left", padding:"10px 14px", color:"#718096", fontWeight:600, fontSize:12 }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length===0 && (
                                <tr><td colSpan={6} style={{ textAlign:"center", padding:40, color:"#a0aec0" }}>No users found</td></tr>
                            )}
                            {filtered.map(u => {
                                const imgUrl = u.profile_image
                                    ? (u.profile_image.startsWith('http') ? u.profile_image : `${API_BASE}/storage/${u.profile_image}`)
                                    : null;
                                return (
                                    <tr key={u.id} style={{ borderBottom:"1px solid #f7fafc", opacity:u.deleted_at?.5:1 }}>
                                        <td style={{ padding:"10px 14px" }}>
                                            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                                                <div style={{
                                                    width:34, height:34, borderRadius:"50%",
                                                    background: imgUrl?"transparent":avatarColor(u.name),
                                                    display:"flex", alignItems:"center", justifyContent:"center",
                                                    color:"white", fontWeight:800, fontSize:13, flexShrink:0,
                                                    overflow:"hidden",
                                                }}>
                                                    {imgUrl
                                                        ? <img src={imgUrl} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                                                        : (u.name||"U")[0].toUpperCase()
                                                    }
                                                </div>
                                                <span style={{ fontWeight:600, color:"#1C2233" }}>{u.name}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding:"10px 14px", color:"#718096" }}>{u.email}</td>
                                        {/* phone_number from DB */}
                                        <td style={{ padding:"10px 14px", color:"#718096" }}>{u.phone_number||"—"}</td>
                                        <td style={{ padding:"10px 14px" }}>
                                            <span style={{ fontSize:11, fontWeight:700, textTransform:"capitalize", padding:"2px 8px", borderRadius:10,
                                                color:u.role==='admin'?"#5B4FCF":"#3D6FD4",
                                                background:u.role==='admin'?"#faf5ff":"#ebf8ff"
                                            }}>
                                                {u.role||"user"}
                                            </span>
                                        </td>
                                        <td style={{ padding:"10px 14px" }}>
                                            <span style={{ fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:10,
                                                color:u.deleted_at?"#fc8181":"#48bb78",
                                                background:u.deleted_at?"#fff5f5":"#f0fff4"
                                            }}>
                                                {u.deleted_at?"Deleted":"Active"}
                                            </span>
                                        </td>
                                        <td style={{ padding:"10px 14px" }}>
                                            <div style={{ display:"flex", gap:6 }}>
                                                <Btn onClick={()=>{setSelected(u);setModal('view')}} color="#718096">View</Btn>
                                                {!u.deleted_at ? (
                                                    <Btn onClick={()=>{setSelected(u);setModal('delete')}} color="#fc8181">Delete</Btn>
                                                ) : (
                                                    <>
                                                        <Btn onClick={()=>restore(u)}                        color="#48bb78">Restore</Btn>
                                                        <Btn onClick={()=>{setSelected(u);setModal('force')}} color="#c53030">Force Del</Btn>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* View User Detail Modal */}
            {modal==='view' && selected && (
                <Modal title="User Details" onClose={()=>setModal(null)}>
                    <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:20 }}>
                        <div style={{
                            width:52, height:52, borderRadius:"50%",
                            background: selected.profile_image ? "transparent" : avatarColor(selected.name),
                            display:"flex", alignItems:"center", justifyContent:"center",
                            color:"white", fontWeight:800, fontSize:20, overflow:"hidden",
                        }}>
                            {selected.profile_image
                                ? <img src={selected.profile_image.startsWith('http')?selected.profile_image:`${API_BASE}/storage/${selected.profile_image}`} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                                : (selected.name||"U")[0].toUpperCase()
                            }
                        </div>
                        <div>
                            <div style={{ fontWeight:700, fontSize:16, color:"#1C2233" }}>{selected.name}</div>
                            <div style={{ fontSize:12, color:"#718096" }}>{selected.email}</div>
                        </div>
                    </div>
                    {/* All DB fields shown */}
                    <InfoRow label="Phone Number" value={selected.phone_number} />
                    <InfoRow label="Address"      value={selected.address} />
                    <InfoRow label="Role"         value={selected.role} />
                    <InfoRow label="Joined"       value={selected.created_at ? new Date(selected.created_at).toLocaleDateString() : null} />
                    <InfoRow label="Status"       value={selected.deleted_at ? "Deleted" : "Active"} />
                    <div style={{ display:"flex", justifyContent:"flex-end", marginTop:16 }}>
                        <Btn onClick={()=>setModal(null)} color="#718096">Close</Btn>
                    </div>
                </Modal>
            )}

            {/* Delete Modal */}
            {modal==='delete' && selected && (
                <Modal title="Delete User" onClose={()=>setModal(null)}>
                    <p style={{ color:"#718096", fontSize:14 }}>Soft-delete <strong>{selected.name}</strong>? They can be restored later.</p>
                    <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
                        <Btn onClick={()=>setModal(null)} color="#718096">Cancel</Btn>
                        <Btn onClick={softDelete} color="#fc8181">Delete</Btn>
                    </div>
                </Modal>
            )}

            {/* Force Delete Modal */}
            {modal==='force' && selected && (
                <Modal title="Permanently Delete User" onClose={()=>setModal(null)}>
                    <p style={{ color:"#c53030", fontSize:14 }}>⚠️ Permanently delete <strong>{selected.name}</strong>? Cannot be undone.</p>
                    <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
                        <Btn onClick={()=>setModal(null)} color="#718096">Cancel</Btn>
                        <Btn onClick={confirmForce} color="#c53030">Delete Forever</Btn>
                    </div>
                </Modal>
            )}
        </div>
    );
}

import { useEffect, useState } from 'react';
import axiosClient from '../../axios/axios-client';

const BRAND = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";

function Modal({ title, onClose, children }) {
    return (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.45)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:20 }}>
            <div style={{ background:"white", borderRadius:12, padding:28, width:"100%", maxWidth:440, boxShadow:"0 20px 60px rgba(0,0,0,.3)" }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
                    <h2 style={{ margin:0, fontSize:18, fontWeight:800, color:"#1C2233" }}>{title}</h2>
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

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading,    setLoading]    = useState(true);
    const [modal,      setModal]      = useState(null);
    const [selected,   setSelected]   = useState(null);
    const [form,       setForm]       = useState({ name: "", description: "" });
    const [errors,     setErrors]     = useState(null);

    const load = () => {
        setLoading(true);
        const getCats = axiosClient.get('/admin/categories').catch(() => axiosClient.get('/categories'));
        Promise.all([getCats, axiosClient.get('/books')])
            .then(([cRes, bRes]) => {
                const toList = (res) => {
                    const d = res.data;
                    return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];
                };
                const rawCats  = toList(cRes);
                const rawBooks = toList(bRes);
                const countMap = {};
                rawBooks.forEach(b => {
                    if (b.category_id) countMap[b.category_id] = (countMap[b.category_id] || 0) + 1;
                });
                setCategories(rawCats.map(c => ({ ...c, _bookCount: countMap[c.id] || 0 })));
            })
            .finally(() => setLoading(false));
    };
    useEffect(load, []);

    const openAdd  = () => { setForm({ name:"", description:"" }); setErrors(null); setModal('add'); };
    const openEdit = (c) => { setSelected(c); setForm({ name: c.name, description: c.description || "" }); setErrors(null); setModal('edit'); };
    const openDel  = (c) => { setSelected(c); setModal('delete'); };

    const saveAdd = () => {
        setErrors(null);
        axiosClient.post('/admin/categories', form)
            .then(() => { setModal(null); load(); })
            .catch(e => setErrors(e.response?.data?.errors || { err: ["Failed"] }));
    };

    const saveEdit = () => {
        setErrors(null);
        axiosClient.put(`/admin/categories/${selected.id}`, form)
            .then(() => { setModal(null); load(); })
            .catch(e => setErrors(e.response?.data?.errors || { err: ["Failed"] }));
    };

    const softDelete = () => axiosClient.delete(`/admin/categories/${selected.id}`).then(() => { setModal(null); load(); });
    const restore    = (c) => axiosClient.post(`/admin/categories/${c.id}/restore`).then(load);
    const forceDelete = (c) => {
        if (window.confirm(`Permanently delete "${c.name}"? This cannot be undone.`)) {
            axiosClient.delete(`/admin/categories/${c.id}/force`).then(load);
        }
    };

    return (
        <div style={{ fontFamily:"'Segoe UI', sans-serif" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:22 }}>
                <div>
                    <h1 style={{ fontSize:22, fontWeight:800, color:"#1C2233", margin:0 }}>Categories</h1>
                    <div style={{ height:3, background:BRAND, borderRadius:2, marginTop:8, maxWidth:80 }} />
                </div>
                <button onClick={openAdd} style={{ padding:"9px 18px", background:"#1C2233", color:"white", border:"none", borderRadius:8, fontWeight:700, cursor:"pointer", fontSize:13 }}>
                    + Add Category
                </button>
            </div>

            {loading ? (
                <div style={{ textAlign:"center", padding:60, color:"#a0aec0" }}>Loading…</div>
            ) : (
                <div style={{ background:"white", borderRadius:12, boxShadow:"0 1px 8px rgba(0,0,0,.06)", overflow:"hidden" }}>
                    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                        <thead>
                            <tr style={{ background:"#f7fafc", borderBottom:"2px solid #e2e8f0" }}>
                                {["#","Name","Description","Books","Status","Actions"].map(h => (
                                    <th key={h} style={{ textAlign:"left", padding:"10px 14px", color:"#718096", fontWeight:600, fontSize:12 }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {categories.length === 0 && (
                                <tr><td colSpan={6} style={{ textAlign:"center", padding:40, color:"#a0aec0" }}>No categories found</td></tr>
                            )}
                            {categories.map((c, i) => (
                                <tr key={c.id} style={{ borderBottom:"1px solid #f7fafc", opacity: c.deleted_at ? .5 : 1 }}>
                                    <td style={{ padding:"10px 14px", color:"#a0aec0" }}>{i+1}</td>
                                    <td style={{ padding:"10px 14px", fontWeight:600, color:"#1C2233" }}>{c.name}</td>
                                    <td style={{ padding:"10px 14px", color:"#718096" }}>{c.description || "—"}</td>
                                    <td style={{ padding:"10px 14px" }}>
                                        <span style={{ fontSize:12, fontWeight:700, background:"#f7fafc", color:"#718096", padding:"2px 10px", borderRadius:10 }}>
                                            {c._bookCount || 0} book{(c._bookCount || 0) !== 1 ? "s" : ""}
                                        </span>
                                    </td>
                                    <td style={{ padding:"10px 14px" }}>
                                        <span style={{ fontSize:11, fontWeight:700, color: c.deleted_at ? "#fc8181" : "#48bb78", background: c.deleted_at ? "#fff5f5" : "#f0fff4", padding:"2px 8px", borderRadius:10 }}>
                                            {c.deleted_at ? "Deleted" : "Active"}
                                        </span>
                                    </td>
                                    <td style={{ padding:"10px 14px" }}>
                                        <div style={{ display:"flex", gap:6 }}>
                                            {!c.deleted_at ? (
                                                <>
                                                    <Btn onClick={() => openEdit(c)} color="#3D6FD4">Edit</Btn>
                                                    <Btn onClick={() => openDel(c)}  color="#fc8181">Delete</Btn>
                                                </>
                                            ) : (
                                                <>
                                                    <Btn onClick={() => restore(c)}     color="#48bb78">Restore</Btn>
                                                    <Btn onClick={() => forceDelete(c)} color="#c53030">Force Del</Btn>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {(modal === 'add' || modal === 'edit') && (
                <Modal title={modal === 'add' ? "Add Category" : "Edit Category"} onClose={() => setModal(null)}>
                    {errors && (
                        <div style={{ background:"#fff5f5", border:"1px solid #fc8181", borderRadius:8, padding:"8px 12px", marginBottom:14 }}>
                            {Object.keys(errors).map(k => <p key={k} style={{ color:"#c53030", fontSize:12, margin:0 }}>{errors[k][0]}</p>)}
                        </div>
                    )}
                    <div style={{ marginBottom:14 }}>
                        <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#4a5568", marginBottom:4 }}>Name</label>
                        <input value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} placeholder="Category name"
                            style={{ width:"100%", padding:"9px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, boxSizing:"border-box" }}
                        />
                    </div>
                    <div style={{ marginBottom:14 }}>
                        <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#4a5568", marginBottom:4 }}>Description</label>
                        <textarea value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} rows={3} placeholder="Optional description"
                            style={{ width:"100%", padding:"9px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, boxSizing:"border-box" }}
                        />
                    </div>
                    <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
                        <Btn onClick={() => setModal(null)} color="#718096">Cancel</Btn>
                        <Btn onClick={modal==='add' ? saveAdd : saveEdit} color="#1C2233">{modal==='add' ? "Create" : "Save"}</Btn>
                    </div>
                </Modal>
            )}

            {modal === 'delete' && selected && (
                <Modal title="Delete Category" onClose={() => setModal(null)}>
                    <p style={{ color:"#718096", fontSize:14 }}>Soft-delete "<strong>{selected.name}</strong>"? It can be restored later.</p>
                    <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
                        <Btn onClick={() => setModal(null)} color="#718096">Cancel</Btn>
                        <Btn onClick={softDelete} color="#fc8181">Delete</Btn>
                    </div>
                </Modal>
            )}
        </div>
    );
}

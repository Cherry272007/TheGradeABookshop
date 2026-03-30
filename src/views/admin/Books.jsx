import { useEffect, useState } from 'react';
import axiosClient from '../../axios/axios-client';

const BRAND = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";

const emptyBook = { title: "", author: "", description: "", price: "", stock: "", category_id: "" };

function Modal({ title, onClose, children }) {
    return (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.45)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:20 }}>
            <div style={{ background:"white", borderRadius:12, padding:28, width:"100%", maxWidth:520, maxHeight:"90vh", overflowY:"auto", boxShadow:"0 20px 60px rgba(0,0,0,.3)" }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
                    <h2 style={{ margin:0, fontSize:18, fontWeight:800, color:"#1C2233" }}>{title}</h2>
                    <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"#718096" }}>✕</button>
                </div>
                {children}
            </div>
        </div>
    );
}

const Field = ({ label, value, onChange, type="text", placeholder, textarea }) => (
    <div style={{ marginBottom:14 }}>
        <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#4a5568", marginBottom:4 }}>{label}</label>
        {textarea
            ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3}
                style={{ width:"100%", padding:"9px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, boxSizing:"border-box", resize:"vertical" }} />
            : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
                style={{ width:"100%", padding:"9px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, boxSizing:"border-box" }} />
        }
    </div>
);

export default function Books() {
    const [books,      setBooks]      = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading,    setLoading]    = useState(true);
    const [modal,      setModal]      = useState(null); // null | 'add' | 'edit' | 'delete' | 'restock' | 'restore' | 'force'
    const [selected,   setSelected]   = useState(null);
    const [form,       setForm]       = useState(emptyBook);
    const [restockQty, setRestockQty] = useState(0);
    const [errors,     setErrors]     = useState(null);
    const [search,     setSearch]     = useState('');

    const load = () => {
        setLoading(true);
        Promise.all([axiosClient.get('/books'), axiosClient.get('/categories')])
            .then(([bRes, cRes]) => {
                const toList = (res) => {
                    const d = res.data;
                    return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];
                };
                const rawBooks = toList(bRes);
                const rawCats  = toList(cRes);
                const catMap = {};
                rawCats.forEach(c => { catMap[c.id] = c.name; });
                setBooks(rawBooks.map(b => ({
                    ...b,
                    _categoryName: b.category?.name || catMap[b.category_id] || null,
                })));
                setCategories(rawCats);
            })
            .finally(() => setLoading(false));
    };
    useEffect(load, []);

    const openAdd  = () => { setForm(emptyBook); setErrors(null); setModal('add'); };
    const openEdit = (b) => { setSelected(b); setForm({ title: b.title, author: b.author || "", description: b.description || "", price: b.price, stock: b.stock, category_id: b.category_id || "" }); setErrors(null); setModal('edit'); };
    const openDel  = (b) => { setSelected(b); setModal('delete'); };
    const openRestock = (b) => { setSelected(b); setRestockQty(0); setModal('restock'); };

    const saveAdd = () => {
        setErrors(null);
        axiosClient.post('/admin/books', form)
            .then(() => { setModal(null); load(); })
            .catch(e => setErrors(e.response?.data?.errors || { err: ["Failed to create book"] }));
    };

    const saveEdit = () => {
        setErrors(null);
        const fd = new FormData();
        fd.append('title',       form.title);
        fd.append('author',      form.author);
        fd.append('description', form.description);
        fd.append('price',       form.price);
        fd.append('stock',       form.stock);
        fd.append('category_id', form.category_id);
        axiosClient.post(`/admin/books/${selected.id}`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' }
        })
            .then(() => { setModal(null); load(); })
            .catch(e => setErrors(e.response?.data?.errors || { err: ["Failed to update book"] }));
    };

    const softDelete = () => {
        axiosClient.delete(`/admin/books/${selected.id}`).then(() => { setModal(null); load(); });
    };

    const restore = (b) => {
        axiosClient.post(`/admin/books/${b.id}/restore`).then(load);
    };

    const forceDelete = (b) => {
        setSelected(b); setModal('force');
    };

    const confirmForce = () => {
        axiosClient.delete(`/admin/books/${selected.id}/force`).then(() => { setModal(null); load(); });
    };

    const doRestock = () => {
        if (!restockQty || Number(restockQty) <= 0) return;
        const newStock = Number(selected.stock) + Number(restockQty);
        const fd = new FormData();
        fd.append('title',       selected.title);
        fd.append('author',      selected.author || '');
        fd.append('description', selected.description || '');
        fd.append('price',       selected.price);
        fd.append('stock',       newStock);
        fd.append('category_id', selected.category_id || '');
        fd.append('status',      selected.status || 'active');
        axiosClient.post(`/admin/books/${selected.id}`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }).then(() => { setModal(null); load(); });
    };

    const filteredBooks = books.filter(b =>
        b.title?.toLowerCase().includes(search.toLowerCase()) ||
        b.author?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ fontFamily: "'Segoe UI', sans-serif" }}>
            {/* Header */}
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:22 }}>
                <div>
                    <h1 style={{ fontSize:22, fontWeight:800, color:"#1C2233", margin:0 }}>Books</h1>
                    <div style={{ height:3, background:BRAND, borderRadius:2, marginTop:8, maxWidth:80 }} />
                </div>
                <button onClick={openAdd} style={{ padding:"9px 18px", background:"#1C2233", color:"white", border:"none", borderRadius:8, fontWeight:700, cursor:"pointer", fontSize:13 }}>
                    + Add Book
                </button>
            </div>

            {/* Search */}
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search books or authors…"
                style={{ width:"100%", maxWidth:320, padding:"9px 14px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, marginBottom:16, boxSizing:"border-box" }}
            />

            {loading ? (
                <div style={{ textAlign:"center", padding:60, color:"#a0aec0" }}>Loading…</div>
            ) : (
                <div style={{ background:"white", borderRadius:12, boxShadow:"0 1px 8px rgba(0,0,0,.06)", overflow:"hidden" }}>
                    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                        <thead>
                            <tr style={{ background:"#f7fafc", borderBottom:"2px solid #e2e8f0" }}>
                                {["Title","Author","Category","Price","Stock","Status","Actions"].map(h => (
                                    <th key={h} style={{ textAlign:"left", padding:"10px 14px", color:"#718096", fontWeight:600, fontSize:12 }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBooks.length === 0 && (
                                <tr><td colSpan={7} style={{ textAlign:"center", padding:40, color:"#a0aec0" }}>No books found</td></tr>
                            )}
                            {filteredBooks.map(b => (
                                <tr key={b.id} style={{ borderBottom:"1px solid #f7fafc", opacity: b.deleted_at ? .5 : 1 }}>
                                    <td style={{ padding:"10px 14px", fontWeight:600, color:"#1C2233" }}>{b.title}</td>
                                    <td style={{ padding:"10px 14px", color:"#718096" }}>{b.author || "—"}</td>
                                    <td style={{ padding:"10px 14px", color:"#718096" }}>{b.category?.name || b._categoryName || "—"}</td>
                                    <td style={{ padding:"10px 14px", fontWeight:700, color:"#F07A1A" }}>${parseFloat(b.price||0).toFixed(2)}</td>
                                    <td style={{ padding:"10px 14px" }}>
                                        <span style={{ fontWeight:700, color: b.stock < 5 ? "#fc8181" : "#48bb78" }}>{b.stock}</span>
                                    </td>
                                    <td style={{ padding:"10px 14px" }}>
                                        <span style={{ fontSize:11, fontWeight:700, color: b.deleted_at ? "#fc8181" : "#48bb78", background: b.deleted_at ? "#fff5f5" : "#f0fff4", padding:"2px 8px", borderRadius:10 }}>
                                            {b.deleted_at ? "Deleted" : "Active"}
                                        </span>
                                    </td>
                                    <td style={{ padding:"10px 14px" }}>
                                        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                                            {!b.deleted_at ? (
                                                <>
                                                    <Btn onClick={() => openEdit(b)}    color="#3D6FD4">Edit</Btn>
                                                    <Btn onClick={() => openRestock(b)} color="#1ABFAA">Restock</Btn>
                                                    <Btn onClick={() => openDel(b)}     color="#fc8181">Delete</Btn>
                                                </>
                                            ) : (
                                                <>
                                                    <Btn onClick={() => restore(b)}     color="#48bb78">Restore</Btn>
                                                    <Btn onClick={() => forceDelete(b)} color="#c53030">Force Del</Btn>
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

            {/* ── Modals ── */}
            {(modal === 'add' || modal === 'edit') && (
                <Modal title={modal === 'add' ? "Add Book" : "Edit Book"} onClose={() => setModal(null)}>
                    {errors && (
                        <div style={{ background:"#fff5f5", border:"1px solid #fc8181", borderRadius:8, padding:"8px 12px", marginBottom:14 }}>
                            {Object.keys(errors).map(k => <p key={k} style={{ color:"#c53030", fontSize:12, margin:"2px 0" }}>{errors[k][0]}</p>)}
                        </div>
                    )}
                    <Field label="Title"       value={form.title}       onChange={v => setForm(f=>({...f,title:v}))}       placeholder="Book title" />
                    <Field label="Author"      value={form.author}      onChange={v => setForm(f=>({...f,author:v}))}      placeholder="Author name" />
                    <Field label="Description" value={form.description} onChange={v => setForm(f=>({...f,description:v}))} placeholder="Short description" textarea />
                    <Field label="Price ($)"   value={form.price}       onChange={v => setForm(f=>({...f,price:v}))}       type="number" placeholder="0.00" />
                    <Field label="Stock"       value={form.stock}       onChange={v => setForm(f=>({...f,stock:v}))}       type="number" placeholder="0" />
                    <div style={{ marginBottom:14 }}>
                        <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#4a5568", marginBottom:4 }}>Category</label>
                        <select value={form.category_id} onChange={e => setForm(f=>({...f,category_id:e.target.value}))}
                            style={{ width:"100%", padding:"9px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13 }}>
                            <option value="">Select category</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:4 }}>
                        <Btn onClick={() => setModal(null)} color="#718096">Cancel</Btn>
                        <Btn onClick={modal==='add' ? saveAdd : saveEdit} color="#1C2233">{modal==='add' ? "Create" : "Save"}</Btn>
                    </div>
                </Modal>
            )}

            {modal === 'delete' && selected && (
                <Modal title="Delete Book" onClose={() => setModal(null)}>
                    <p style={{ color:"#718096", fontSize:14 }}>Soft-delete "<strong>{selected.title}</strong>"? It can be restored later.</p>
                    <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
                        <Btn onClick={() => setModal(null)} color="#718096">Cancel</Btn>
                        <Btn onClick={softDelete} color="#fc8181">Delete</Btn>
                    </div>
                </Modal>
            )}

            {modal === 'force' && selected && (
                <Modal title="Permanently Delete" onClose={() => setModal(null)}>
                    <p style={{ color:"#c53030", fontSize:14 }}>⚠️ This will <strong>permanently</strong> delete "<strong>{selected.title}</strong>". This cannot be undone.</p>
                    <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
                        <Btn onClick={() => setModal(null)} color="#718096">Cancel</Btn>
                        <Btn onClick={confirmForce} color="#c53030">Permanently Delete</Btn>
                    </div>
                </Modal>
            )}

            {modal === 'restock' && selected && (
                <Modal title={`Restock: ${selected.title}`} onClose={() => setModal(null)}>
                    <p style={{ color:"#718096", fontSize:13, marginBottom:12 }}>Current stock: <strong>{selected.stock}</strong></p>
                    <Field label="Add Quantity" value={restockQty} onChange={setRestockQty} type="number" placeholder="0" />
                    <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
                        <Btn onClick={() => setModal(null)} color="#718096">Cancel</Btn>
                        <Btn onClick={doRestock} color="#1ABFAA">Restock</Btn>
                    </div>
                </Modal>
            )}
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

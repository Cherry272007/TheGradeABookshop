import { useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axiosClient from '../../axios/axios-client';
import { useStateContext } from '../../contexts/ContextProvider';

const API_BASE = import.meta.env.VITE_API_BASE_URL;

/* ─── helpers ─────────────────────────────────────── */
const toList = res => { const d = res.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : d?.data && !Array.isArray(d.data) && typeof d.data==='object' ? [d.data] : []; };
const toTotal = (res, list) => { const d = res.data; return d?.total ?? d?.data?.total ?? list.length; };

/* ─── tiny shared components ──────────────────────── */
function Modal({ title, onClose, children }) {
    return (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.5)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:2000, padding:20 }}>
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

function Field({ label, value, onChange, type="text", placeholder, textarea, readOnly }) {
    return (
        <div style={{ marginBottom:14 }}>
            <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#4a5568", marginBottom:4 }}>{label}</label>
            {textarea
                ? <textarea value={value} onChange={e=>onChange&&onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly} rows={3}
                    style={{ width:"100%", padding:"9px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, boxSizing:"border-box", resize:"vertical", background:readOnly?"#f7fafc":"white" }} />
                : <input type={type} value={value} onChange={e=>onChange&&onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly}
                    style={{ width:"100%", padding:"9px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, boxSizing:"border-box", background:readOnly?"#f7fafc":"white" }} />
            }
        </div>
    );
}

function Btn({ onClick, color="#1C2233", children, disabled, small }) {
    return (
        <button onClick={onClick} disabled={disabled} style={{ padding: small?"4px 10px":"7px 16px", background:disabled?"#cbd5e0":color, color:"white", border:"none", borderRadius:6, fontSize: small?11:13, fontWeight:600, cursor:disabled?"not-allowed":"pointer" }}>
            {children}
        </button>
    );
}

function Toast({ toast }) {
    if (!toast) return null;
    return (
        <div style={{ position:"fixed", top:24, right:24, zIndex:9999, background: toast.type==='error'?"#c53030":"#276749", color:"white", padding:"11px 18px", borderRadius:8, fontSize:13, fontWeight:600, boxShadow:"0 4px 16px rgba(0,0,0,.2)" }}>
            {toast.type==='error'?"⚠️":"✅"} {toast.msg}
        </div>
    );
}

/* ─────────────────────────────────────────────────── */
/* TAB: OVERVIEW                                        */
/* ─────────────────────────────────────────────────── */
function OverviewTab() {
    const [stats, setStats]  = useState({ books:0, users:0, orders:0, revenue:"0.00" });
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            axiosClient.get('/admin/orders?per_page=9999'),
            axiosClient.get('/books?per_page=9999'),
            axiosClient.get('/admin/users'),
        ])
            .then(([oRes, bRes, uRes]) => {
                const od = oRes.data, bd = bRes.data, ud = uRes.data;
                const allOrders = Array.isArray(od?.data?.data) ? od.data.data : Array.isArray(od?.data) ? od.data : Array.isArray(od) ? od : [];
                const allBooks  = Array.isArray(bd) ? bd : Array.isArray(bd?.data) ? bd.data : [];
                const allUsers  = Array.isArray(ud) ? ud : Array.isArray(ud?.data) ? ud.data : [];
                const revenue    = allOrders.reduce((s,o) => s + parseFloat(o.total_amount||0), 0);
                const totalStock = allBooks.reduce((s,b)  => s + parseInt(b.stock||0), 0);
                setStats({
                    orders:  od?.data?.total ?? od?.total ?? allOrders.length,
                    books:   bd?.total ?? bd?.data?.total ?? allBooks.length,
                    users:   ud?.total ?? ud?.data?.total ?? allUsers.length,
                    revenue: revenue.toFixed(2),
                    stock:   totalStock,
                });
                setOrders(allOrders.slice(0, 6));
            })
            .finally(() => setLoading(false));
    }, []);

    const STATUS_COLORS = { completed:["#f0fff4","#276749"], processing:["#fffbeb","#92400e"], shipped:["#ebf8ff","#1a365d"], cancelled:["#fff5f5","#742a2a"], pending:["#faf5ff","#44337a"] };

    if (loading) return <div style={{ textAlign:"center", padding:60, color:"#a0aec0" }}>Loading…</div>;

    return (
        <div>
            {/* Stats */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(160px,1fr))", gap:16, marginBottom:28 }}>
                {[["📚","Books",stats.books,"#F5C518"],["📦","Stock",stats.stock||0,"#1ABFAA"],["🛒","Orders",stats.orders,"#3D6FD4"],["💰","Revenue","$"+stats.revenue,"#F07A1A"],["👤","Users",stats.users,"#5B4FCF"]].map(([icon,label,val,color])=>(
                    <div key={label} style={{ background:"white", borderRadius:12, padding:"18px 20px", boxShadow:"0 1px 8px rgba(0,0,0,.06)", borderLeft:`4px solid ${color}` }}>
                        <div style={{ fontSize:22, marginBottom:6 }}>{icon}</div>
                        <div style={{ fontSize:26, fontWeight:800, color:"#1C2233" }}>{val}</div>
                        <div style={{ fontSize:12, color:"#718096" }}>{label}</div>
                    </div>
                ))}
            </div>
            {/* Recent orders */}
            <div style={{ background:"white", borderRadius:12, padding:20, boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                <h3 style={{ fontSize:15, fontWeight:700, color:"#1C2233", margin:"0 0 14px" }}>Recent Orders</h3>
                {orders.length === 0 ? <div style={{ color:"#a0aec0", textAlign:"center", padding:30 }}>No orders yet</div> : (
                    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                        <thead><tr style={{ borderBottom:"2px solid #f7fafc" }}>
                            {["Order #","Customer","Total","Status","Payment"].map(h=><th key={h} style={{ textAlign:"left", padding:"6px 10px", color:"#718096", fontWeight:600, fontSize:12 }}>{h}</th>)}
                        </tr></thead>
                        <tbody>
                            {orders.map(o => {
                                const [bg,text] = STATUS_COLORS[o.status] || STATUS_COLORS.pending;
                                return (
                                    <tr key={o.id} style={{ borderBottom:"1px solid #f7fafc" }}>
                                        <td style={{ padding:"9px 10px", color:"#5B4FCF", fontWeight:600, fontSize:12 }}>{o.order_number||`#${o.id}`}</td>
                                        <td style={{ padding:"9px 10px" }}>{o.user?.name||"—"}</td>
                                        <td style={{ padding:"9px 10px", fontWeight:700, color:"#F07A1A" }}>${parseFloat(o.total_amount||0).toFixed(2)}</td>
                                        <td style={{ padding:"9px 10px" }}><span style={{ fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:10, background:bg, color:text, textTransform:"capitalize" }}>{o.status||"pending"}</span></td>
                                        <td style={{ padding:"9px 10px" }}><span style={{ fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:10, color:o.payment_status==='paid'?"#276749":"#742a2a", background:o.payment_status==='paid'?"#f0fff4":"#fff5f5" }}>{o.payment_status||"unpaid"}</span></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────── */
/* TAB: BOOKS                                           */
/* ─────────────────────────────────────────────────── */
function BooksTab() {
    const [books,      setBooks]      = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading,    setLoading]    = useState(true);
    const [modal,      setModal]      = useState(null);
    const [selected,   setSelected]   = useState(null);
    const [form,       setForm]       = useState({ title:"", author:"", description:"", price:"", stock:"", category_id:"", status:"active" });
    const [coverFile,  setCoverFile]  = useState(null);
    const [coverPreview, setCoverPreview] = useState(null);
    const [restockQty, setRestockQty] = useState(0);
    const [errors,     setErrors]     = useState(null);
    const [saving,     setSaving]     = useState(false);
    const [search,     setSearch]     = useState('');
    const [toast,      setToast]      = useState(null);
    const fileRef = useRef();

    const showToast = (msg, type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),3000); };

    const load = () => {
        setLoading(true);
        Promise.all([axiosClient.get('/books'), axiosClient.get('/categories')])
            .then(([bRes,cRes]) => {
                const rawCats  = toList(cRes);
                const catMap   = {}; rawCats.forEach(c => { catMap[c.id] = c.name; });
                setBooks(toList(bRes).map(b => ({ ...b, _catName: b.category?.name || catMap[b.category_id] || "—" })));
                setCategories(rawCats);
            })
            .finally(() => setLoading(false));
    };
    useEffect(load, []);

    const openAdd  = () => { setForm({title:"",author:"",description:"",price:"",stock:"",category_id:"",status:"active"}); setCoverFile(null); setCoverPreview(null); setErrors(null); setModal('add'); };
    const openEdit = (b) => { setSelected(b); setForm({title:b.title,author:b.author||"",description:b.description||"",price:b.price,stock:b.stock,category_id:b.category_id||"",status:b.status||"active"}); setCoverFile(null); setCoverPreview(b.cover_image?(b.cover_image.startsWith('http')?b.cover_image:`${API_BASE}/storage/${b.cover_image}`):null); setErrors(null); setModal('edit'); };
    const openDel  = (b) => { setSelected(b); setModal('delete'); };
    const openResto= (b) => { setSelected(b); setRestockQty(0); setModal('restock'); };

    const buildFD  = () => { const fd=new FormData(); Object.entries(form).forEach(([k,v])=>{ if(v!==''&&v!==null&&v!==undefined) fd.append(k,v); }); if(coverFile)fd.append('cover_image',coverFile); return fd; };

    const saveAdd  = () => { setSaving(true); setErrors(null); axiosClient.post('/admin/books',buildFD(),{headers:{'Content-Type':'multipart/form-data'}}).then(()=>{setModal(null);load();showToast("Book added!");}).catch(e=>{ const r=e.response?.data; setErrors(r?.errors || (r?.message?{general:[r.message]}:{general:['Failed. Please try again.']})); }).finally(()=>setSaving(false)); };
    const saveEdit = () => { setSaving(true); setErrors(null); axiosClient.post(`/admin/books/${selected.id}`,buildFD(),{headers:{'Content-Type':'multipart/form-data'}}).then(()=>{setModal(null);load();showToast("Book updated!");}).catch(e=>setErrors(e.response?.data?.errors||{e:["Failed"]})).finally(()=>setSaving(false)); };
    const doDelete = () => { axiosClient.delete(`/admin/books/${selected.id}`).then(()=>{setModal(null);load();showToast("Book deleted");}).catch(()=>showToast("Failed","error")); };
    const doRestore= (b) => { axiosClient.post(`/admin/books/${b.id}/restore`).then(()=>{load();showToast("Restored!");}).catch(()=>showToast("Failed","error")); };
    const doRestock= () => {
        if(!restockQty||Number(restockQty)<=0) return;
        const ns = Number(selected.stock)+Number(restockQty);
        const fd=new FormData(); fd.append('title',selected.title); fd.append('author',selected.author||''); fd.append('description',selected.description||''); fd.append('price',selected.price); fd.append('stock',ns); fd.append('category_id',selected.category_id||''); fd.append('status',selected.status||'active');
        axiosClient.post(`/admin/books/${selected.id}`,fd,{headers:{'Content-Type':'multipart/form-data'}}).then(()=>{setModal(null);load();showToast(`Stock: ${selected.stock}→${ns}`);}).catch(()=>showToast("Failed","error"));
    };

    const filtered = books.filter(b => b.title?.toLowerCase().includes(search.toLowerCase()) || b.author?.toLowerCase().includes(search.toLowerCase()));

    return (
        <div>
            <Toast toast={toast} />
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search books…" style={{ padding:"8px 14px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, width:240 }} />
                <Btn onClick={openAdd} color="#F07A1A">+ Add Book</Btn>
            </div>
            {loading ? <div style={{ textAlign:"center", padding:60, color:"#a0aec0" }}>Loading…</div> : (
                <div style={{ background:"white", borderRadius:12, scrollBehavior:"smooth", overflowY:"hidden", boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                        <thead><tr style={{ background:"#f7fafc", borderBottom:"2px solid #e2e8f0" }}>
                            {["Cover","Title","Author","Category","Price","Stock","Status","Actions"].map(h=><th key={h} style={{ textAlign:"left", padding:"10px 14px", color:"#718096", fontWeight:600, fontSize:12 }}>{h}</th>)}
                        </tr></thead>
                        <tbody>
                            {filtered.length===0 && <tr><td colSpan={8} style={{ textAlign:"center", padding:40, color:"#a0aec0" }}>No books found</td></tr>}
                            {filtered.map(b => {
                                const coverUrl = b.cover_image ? (b.cover_image.startsWith('http')?b.cover_image:`${API_BASE}/storage/${b.cover_image}`) : null;
                                return (
                                    <tr key={b.id} style={{ borderBottom:"1px solid #f7fafc", opacity:b.deleted_at?.5:1 }}>
                                        <td style={{ padding:"8px 14px" }}>{coverUrl?<img src={coverUrl} alt="" style={{ width:32,height:44,objectFit:"cover",borderRadius:3 }}/>:<div style={{ width:32,height:44,background:"#e2e8f0",borderRadius:3,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16 }}>📚</div>}</td>
                                        <td style={{ padding:"10px 14px", fontWeight:600, color:"#1C2233" }}>{b.title}</td>
                                        <td style={{ padding:"10px 14px", color:"#718096" }}>{b.author||"—"}</td>
                                        <td style={{ padding:"10px 14px", color:"#718096" }}>{b._catName}</td>
                                        <td style={{ padding:"10px 14px", fontWeight:700, color:"#F07A1A" }}>${parseFloat(b.price||0).toFixed(2)}</td>
                                        <td style={{ padding:"10px 14px" }}><span style={{ fontWeight:700, color:b.stock<5?"#fc8181":"#48bb78" }}>{b.stock}</span></td>
                                        <td style={{ padding:"10px 14px" }}><span style={{ fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:10, textTransform:"capitalize", color:b.deleted_at?"#fc8181":b.status==='active'?"#276749":"#92400e", background:b.deleted_at?"#fff5f5":b.status==='active'?"#f0fff4":"#fffbeb" }}>{b.deleted_at?"Deleted":b.status}</span></td>
                                        <td style={{ padding:"10px 14px" }}>
                                            <div style={{ display:"flex", gap:2, flexWrap:"wrap" }}>
                                                {!b.deleted_at ? (<>
                                                    <Btn small onClick={()=>openEdit(b)} color="#3D6FD4">Edit</Btn>
                                                    <Btn small onClick={()=>openResto(b)} color="#1ABFAA">Stock</Btn>
                                                    <Btn small onClick={()=>openDel(b)} color="#fc8181">Del</Btn>
                                                </>) : (<>
                                                    <Btn small onClick={()=>doRestore(b)} color="#48bb78">Restore</Btn>
                                                </>)}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {(modal==='add'||modal==='edit') && (
                <Modal title={modal==='add'?"Add Book":"Edit Book"} onClose={()=>setModal(null)}>
                    {errors && <div style={{ background:"#fff5f5",border:"1px solid #fc8181",borderRadius:8,padding:"8px 12px",marginBottom:14 }}>{Object.values(errors).map((e,i)=><p key={i} style={{ color:"#c53030",fontSize:12,margin:"2px 0" }}>{e[0]}</p>)}</div>}
                    <div style={{ marginBottom:16 }}>
                        <label style={{ display:"block",fontSize:13,fontWeight:600,color:"#4a5568",marginBottom:8 }}>Cover Image</label>
                        <div style={{ display:"flex",gap:14,alignItems:"flex-start" }}>
                            <div
                                onClick={()=>fileRef.current.click()}
                                style={{ width:110,height:155,background:"#f0f4f8",borderRadius:6,overflow:"hidden",flexShrink:0,cursor:"pointer",border:"2px dashed #cbd5e0",display:"flex",alignItems:"center",justifyContent:"center",position:"relative",transition:"border-color .2s" }}
                                onMouseEnter={e=>e.currentTarget.style.borderColor="#F07A1A"}
                                onMouseLeave={e=>e.currentTarget.style.borderColor="#cbd5e0"}
                            >
                                {coverPreview
                                    ? <img src={coverPreview} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }}/>
                                    : <div style={{ textAlign:"center",color:"#a0aec0",fontSize:12,padding:8 }}>
                                        <div style={{ fontSize:28,marginBottom:4 }}>📚</div>
                                        <div style={{ fontWeight:600 }}>Click to upload</div>
                                        <div style={{ fontSize:10,marginTop:2 }}>JPG, PNG</div>
                                      </div>
                                }
                                {coverPreview && (
                                    <div style={{ position:"absolute",inset:0,background:"rgba(0,0,0,.35)",opacity:0,transition:"opacity .2s",display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:12,fontWeight:700 }}
                                        onMouseEnter={e=>e.currentTarget.style.opacity=1}
                                        onMouseLeave={e=>e.currentTarget.style.opacity=0}
                                    >✏ Change</div>
                                )}
                            </div>
                            <div style={{ flex:1,paddingTop:4 }}>
                                <Btn small onClick={()=>fileRef.current.click()} color="#F07A1A" style={{ width:"100%",marginBottom:8 }}>
                                    📁 {coverPreview?"Change Cover":"Upload Cover"}
                                </Btn>
                                {coverFile && <div style={{ fontSize:11,color:"#48bb78",fontWeight:600,marginBottom:4 }}>✓ {coverFile.name}</div>}
                                {!coverPreview && <div style={{ fontSize:11,color:"#a0aec0",lineHeight:1.5 }}>Portrait image (3:4 ratio). Max 2MB.</div>}
                                {coverPreview && (
                                    <button onClick={()=>{setCoverFile(null);setCoverPreview(null);}} style={{ background:"none",border:"none",color:"#e53e3e",fontSize:12,cursor:"pointer",fontWeight:600,padding:0 }}>✕ Remove</button>
                                )}
                            </div>
                        </div>
                        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/jpg" onChange={e=>{const f=e.target.files[0];if(!f)return;setCoverFile(f);const r=new FileReader();r.onload=ev=>setCoverPreview(ev.target.result);r.readAsDataURL(f);}} style={{ display:"none" }} />
                    </div>
                    <Field label="Title *"     value={form.title}       onChange={v=>setForm(f=>({...f,title:v}))}       placeholder="Book title" />
                    <Field label="Author"      value={form.author}      onChange={v=>setForm(f=>({...f,author:v}))}      placeholder="Author name" />
                    <Field label="Description" value={form.description} onChange={v=>setForm(f=>({...f,description:v}))} placeholder="Short description" textarea />
                    <Field label="Price ($)"   value={form.price}       onChange={v=>setForm(f=>({...f,price:v}))}       type="number" placeholder="0.00" />
                    <Field label="Stock"       value={form.stock}       onChange={v=>setForm(f=>({...f,stock:v}))}       type="number" placeholder="0" />
                    <div style={{ marginBottom:14 }}>
                        <label style={{ display:"block",fontSize:13,fontWeight:600,color:"#4a5568",marginBottom:4 }}>Category</label>
                        <select value={form.category_id} onChange={e=>setForm(f=>({...f,category_id:e.target.value}))} style={{ width:"100%",padding:"9px 12px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13 }}>
                            <option value="">Select category</option>
                            {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div style={{ marginBottom:14 }}>
                        <label style={{ display:"block",fontSize:13,fontWeight:600,color:"#4a5568",marginBottom:4 }}>Status</label>
                        <select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))} style={{ width:"100%",padding:"9px 12px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13 }}>
                            <option value="active">Active</option>
                            <option value="out of stock">Out of Stock</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end" }}>
                        <Btn onClick={()=>setModal(null)} color="#718096">Cancel</Btn>
                        <Btn onClick={modal==='add'?saveAdd:saveEdit} disabled={saving}>{saving?"Saving…":modal==='add'?"Add Book":"Save Changes"}</Btn>
                    </div>
                </Modal>
            )}
            {modal==='delete' && selected && (
                <Modal title="Delete Book" onClose={()=>setModal(null)}>
                    <p style={{ color:"#718096",fontSize:14 }}>Soft-delete "<strong>{selected.title}</strong>"? Restorable later.</p>
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end" }}><Btn onClick={()=>setModal(null)} color="#718096">Cancel</Btn><Btn onClick={doDelete} color="#fc8181">Delete</Btn></div>
                </Modal>
            )}
            {modal==='restock' && selected && (
                <Modal title={`Restock: ${selected.title}`} onClose={()=>setModal(null)}>
                    <p style={{ color:"#718096",fontSize:13,marginBottom:12 }}>Current stock: <strong>{selected.stock}</strong></p>
                    <Field label="Add Quantity" value={restockQty} onChange={setRestockQty} type="number" placeholder="0" />
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end" }}><Btn onClick={()=>setModal(null)} color="#718096">Cancel</Btn><Btn onClick={doRestock} color="#1ABFAA">Restock</Btn></div>
                </Modal>
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────────── */
/* TAB: CATEGORIES                                      */
/* ─────────────────────────────────────────────────── */
function CategoriesTab() {
    const [categories, setCategories] = useState([]);
    const [loading,    setLoading]    = useState(true);
    const [modal,      setModal]      = useState(null);
    const [selected,   setSelected]   = useState(null);
    const [form,       setForm]       = useState({ name:"", description:"", status:"active" });
    const [errors,     setErrors]     = useState(null);
    const [toast,      setToast]      = useState(null);

    const showToast = (msg,type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),3000); };

    const load = () => {
        setLoading(true);
        const getCats = axiosClient.get('/admin/categories').catch(()=>axiosClient.get('/categories'));
        Promise.all([getCats, axiosClient.get('/books')])
            .then(([cRes, bRes]) => {
                const rawCats  = toList(cRes);
                const rawBooks = toList(bRes);
                const countMap = {};
                rawBooks.forEach(b => { if(b.category_id) countMap[b.category_id]=(countMap[b.category_id]||0)+1; });
                setCategories(rawCats.map(c=>({...c, _count: countMap[c.id]||0})));
            })
            .finally(()=>setLoading(false));
    };
    useEffect(load, []);

    const openAdd  = () => { setForm({name:"",description:"",status:"active"}); setErrors(null); setModal('add'); };
    const openEdit = (c) => { setSelected(c); setForm({name:c.name,description:c.description||"",status:c.status||"active"}); setErrors(null); setModal('edit'); };
    const saveAdd  = () => { setErrors(null); axiosClient.post('/admin/categories',form).then(()=>{setModal(null);load();showToast("Category added!");}).catch(e=>setErrors(e.response?.data?.errors||{e:["Failed"]})); };
    const saveEdit = () => { setErrors(null); axiosClient.put(`/admin/categories/${selected.id}`,form).then(()=>{setModal(null);load();showToast("Category updated!");}).catch(e=>setErrors(e.response?.data?.errors||{e:["Failed"]})); };
    const doDelete = (c) => { axiosClient.delete(`/admin/categories/${c.id}`).then(()=>{load();showToast("Deleted");}).catch(()=>showToast("Failed","error")); };
    const doRestore= (c) => { axiosClient.post(`/admin/categories/${c.id}/restore`).then(()=>{load();showToast("Restored!");}).catch(()=>showToast("Failed","error")); };

    return (
        <div>
            <Toast toast={toast} />
            <div style={{ display:"flex",justifyContent:"flex-end",marginBottom:16 }}>
                <Btn onClick={openAdd} color="#F07A1A">+ Add Category</Btn>
            </div>
            {loading ? <div style={{ textAlign:"center",padding:60,color:"#a0aec0" }}>Loading…</div> : (
                <div style={{ background:"white",borderRadius:12,overflow:"hidden",boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                    <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
                        <thead><tr style={{ background:"#f7fafc",borderBottom:"2px solid #e2e8f0" }}>
                            {["#","Name","Description","Books","Status","Actions"].map(h=><th key={h} style={{ textAlign:"left",padding:"10px 14px",color:"#718096",fontWeight:600,fontSize:12 }}>{h}</th>)}
                        </tr></thead>
                        <tbody>
                            {categories.length===0 && <tr><td colSpan={6} style={{ textAlign:"center",padding:40,color:"#a0aec0" }}>No categories</td></tr>}
                            {categories.map((c,i)=>(
                                <tr key={c.id} style={{ borderBottom:"1px solid #f7fafc",opacity:c.deleted_at?.5:1 }}>
                                    <td style={{ padding:"10px 14px",color:"#a0aec0" }}>{i+1}</td>
                                    <td style={{ padding:"10px 14px",fontWeight:600,color:"#1C2233" }}>{c.name}</td>
                                    <td style={{ padding:"10px 14px",color:"#718096" }}>{c.description||"—"}</td>
                                    <td style={{ padding:"10px 14px" }}><span style={{ fontSize:12,fontWeight:700,background:"#f7fafc",color:"#718096",padding:"2px 10px",borderRadius:10 }}>{c._count} book{c._count!==1?"s":""}</span></td>
                                    <td style={{ padding:"10px 14px" }}><span style={{ fontSize:11,fontWeight:700,padding:"2px 8px",borderRadius:10,color:c.deleted_at?"#fc8181":"#276749",background:c.deleted_at?"#fff5f5":"#f0fff4" }}>{c.deleted_at?"Deleted":"Active"}</span></td>
                                    <td style={{ padding:"10px 14px" }}>
                                        <div style={{ display:"flex",gap:5 }}>
                                            {!c.deleted_at?(<><Btn small onClick={()=>openEdit(c)} color="#3D6FD4">Edit</Btn><Btn small onClick={()=>doDelete(c)} color="#fc8181">Del</Btn></>):(<Btn small onClick={()=>doRestore(c)} color="#48bb78">Restore</Btn>)}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {(modal==='add'||modal==='edit') && (
                <Modal title={modal==='add'?"Add Category":"Edit Category"} onClose={()=>setModal(null)}>
                    {errors && <div style={{ background:"#fff5f5",border:"1px solid #fc8181",borderRadius:8,padding:"8px 12px",marginBottom:14 }}>{Object.values(errors).map((e,i)=><p key={i} style={{ color:"#c53030",fontSize:12,margin:0 }}>{e[0]}</p>)}</div>}
                    <Field label="Name *"      value={form.name}        onChange={v=>setForm(f=>({...f,name:v}))}        placeholder="Category name" />
                    <Field label="Description" value={form.description} onChange={v=>setForm(f=>({...f,description:v}))} placeholder="Optional" textarea />
                    <div style={{ marginBottom:14 }}>
                        <label style={{ display:"block",fontSize:13,fontWeight:600,color:"#4a5568",marginBottom:4 }}>Status</label>
                        <select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))} style={{ width:"100%",padding:"9px 12px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13 }}>
                            <option value="active">Active</option><option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end" }}><Btn onClick={()=>setModal(null)} color="#718096">Cancel</Btn><Btn onClick={modal==='add'?saveAdd:saveEdit}>{modal==='add'?"Add":"Save"}</Btn></div>
                </Modal>
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────────── */
/* TAB: ORDERS                                          */
/* ─────────────────────────────────────────────────── */
function OrdersTab() {
    const [orders,   setOrders]  = useState([]);
    const [bookMap,  setBookMap] = useState({});
    const [loading,  setLoading] = useState(true);
    const [filter,   setFilter]  = useState('');
    const [viewing,  setViewing] = useState(null);
    const [toast,    setToast]   = useState(null);

    const showToast = (msg,type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),3000); };

    const load = () => {
        setLoading(true);
        Promise.all([
            axiosClient.get('/admin/orders'),
            axiosClient.get('/books?per_page=9999'),
        ])
        .then(([oRes, bRes]) => {
            const od = oRes.data;
            const list = Array.isArray(od?.data?.data) ? od.data.data : Array.isArray(od?.data) ? od.data : Array.isArray(od) ? od : [];
            setOrders(list);
            const bd = bRes.data;
            const books = Array.isArray(bd) ? bd : Array.isArray(bd?.data) ? bd.data : [];
            const map = {};
            books.forEach(b => { map[b.id] = b; });
            setBookMap(map);
        })
        .finally(() => setLoading(false));
    };
    useEffect(load, []);

    /* ── update order status ── */
    const updateStatus = (id, status) => {
        // Try PATCH first, fall back to PUT if 405
        const attempt = (method) =>
            axiosClient[method](`/admin/orders/${id}/status`, { status });

        attempt('patch')
            .catch(err => {
                if (err.response?.status === 405) return attempt('put');
                throw err;
            })
            .then(() => {
                load();
                showToast("Status updated!");
                setViewing(prev => prev ? { ...prev, status } : prev);
            })
            .catch(err => {
                const msg = err.response?.data?.message || JSON.stringify(err.response?.data?.errors) || "Failed";
                showToast(msg, "error");
            });
    };

    /* ── update payment status ── */
    const updatePayment = (id, payment_status) => {
        const attempt = (method) =>
            axiosClient[method](`/admin/orders/${id}/status`, { payment_status });

        attempt('patch')
            .catch(err => {
                if (err.response?.status === 405) return attempt('put');
                throw err;
            })
            .then(() => {
                load();
                showToast("Payment status updated!");
                setViewing(prev => prev ? { ...prev, payment_status } : prev);
            })
            .catch(err => {
                const msg = err.response?.data?.message || JSON.stringify(err.response?.data?.errors) || "Failed";
                showToast(msg, "error");
            });
    };

    const STATUS_COLORS = {
        completed:  ["#f0fff4","#276749"],
        processing: ["#fffbeb","#92400e"],
        shipped:    ["#ebf8ff","#1a365d"],
        cancelled:  ["#fff5f5","#742a2a"],
        pending:    ["#faf5ff","#44337a"],
    };
    const STATUSES = ["pending","processing","shipped","completed","cancelled"];
    const filtered = filter ? orders.filter(o => (o.status||"pending") === filter) : orders;
    const getBook  = (item) => item.book || bookMap[item.book_id] || null;

    return (
        <div>
            <Toast toast={toast} />
            <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap", alignItems:"center" }}>
                {[["All",""],["Pending","pending"],["Processing","processing"],["Shipped","shipped"],["Delivered","delivered"],["Cancelled","cancelled"]].map(([label,val]) => (
                    <button key={val} onClick={() => setFilter(val)} style={{ padding:"6px 14px", borderRadius:20, border:"none", background:filter===val?"#1C2233":"#e2e8f0", color:filter===val?"white":"#4a5568", fontWeight:filter===val?700:400, cursor:"pointer", fontSize:12 }}>{label}</button>
                ))}
                <span style={{ marginLeft:"auto", fontSize:12, color:"#a0aec0" }}>{filtered.length} order{filtered.length!==1?"s":""}</span>
            </div>
            {loading ? <div style={{ textAlign:"center", padding:60, color:"#a0aec0" }}>Loading…</div> : (
                <div style={{ background:"white", borderRadius:12, overflow:"hidden", boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                        <thead>
                            <tr style={{ background:"#f7fafc", borderBottom:"2px solid #e2e8f0" }}>
                                {["Order #","Customer","Date","Items","Total","Status","Payment","Action"].map(h => (
                                    <th key={h} style={{ textAlign:"left", padding:"10px 14px", color:"#718096", fontWeight:600, fontSize:12 }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 && <tr><td colSpan={8} style={{ textAlign:"center", padding:40, color:"#a0aec0" }}>No orders</td></tr>}
                            {filtered.map(o => {
                                const [bg,text] = STATUS_COLORS[o.status] || STATUS_COLORS.pending;
                                const items = o.items || o.order_items || [];
                                const date  = o.order_date || o.created_at;
                                return (
                                    <tr key={o.id} style={{ borderBottom:"1px solid #f7fafc" }}>
                                        <td style={{ padding:"10px 14px", color:"#5B4FCF", fontWeight:700, fontSize:12 }}>{o.order_number || `#${o.id}`}</td>
                                        <td style={{ padding:"10px 14px", fontWeight:600, color:"#1C2233" }}>{o.user?.name || "—"}</td>
                                        <td style={{ padding:"10px 14px", color:"#a0aec0", fontSize:12 }}>{date ? new Date(date).toLocaleDateString() : "—"}</td>
                                        <td style={{ padding:"10px 14px", color:"#718096" }}>{items.length} item{items.length!==1?"s":""}</td>
                                        <td style={{ padding:"10px 14px", fontWeight:700, color:"#F07A1A" }}>${parseFloat(o.total_amount||0).toFixed(2)}</td>
                                        <td style={{ padding:"10px 14px" }}><span style={{ fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:10, background:bg, color:text, textTransform:"capitalize" }}>{o.status||"pending"}</span></td>
                                        <td style={{ padding:"10px 14px" }}><span style={{ fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:10, color:o.payment_status==='paid'?"#276749":"#742a2a", background:o.payment_status==='paid'?"#f0fff4":"#fff5f5" }}>{o.payment_status||"unpaid"}</span></td>
                                        <td style={{ padding:"10px 14px" }}><button onClick={() => setViewing(o)} style={{ padding:"4px 10px", background:"#3D6FD4", color:"white", border:"none", borderRadius:6, fontSize:11, fontWeight:600, cursor:"pointer" }}>View</button></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ── Order detail modal ── */}
            {viewing && (() => {
                const items = viewing.items || viewing.order_items || [];
                const [vbg, vtext] = STATUS_COLORS[viewing.status] || STATUS_COLORS.pending;
                return (
                    <Modal title={`Order — ${viewing.order_number || "#"+viewing.id}`} onClose={() => setViewing(null)}>
                        {/* Status badges */}
                        <div style={{ display:"flex", gap:8, marginBottom:18 }}>
                            <span style={{ fontSize:12, fontWeight:700, padding:"4px 12px", borderRadius:20, background:vbg, color:vtext, textTransform:"capitalize" }}>{viewing.status||"pending"}</span>
                            <span style={{ fontSize:12, fontWeight:700, padding:"4px 12px", borderRadius:20, color:viewing.payment_status==='paid'?"#276749":"#742a2a", background:viewing.payment_status==='paid'?"#f0fff4":"#fff5f5" }}>{viewing.payment_status||"unpaid"}</span>
                        </div>

                        {/* Customer info */}
                        <div style={{ background:"#f7fafc", borderRadius:8, padding:"12px 14px", marginBottom:16, fontFamily:"sans-serif", fontSize:13 }}>
                            <div style={{ fontSize:11, fontWeight:700, color:"#a0aec0", letterSpacing:".5px", marginBottom:8 }}>CUSTOMER INFO</div>
                            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6 }}>
                                <div><span style={{ color:"#a0aec0" }}>Name: </span><strong>{viewing.user?.name || "—"}</strong></div>
                                <div><span style={{ color:"#a0aec0" }}>Phone: </span>{viewing.phone || "—"}</div>
                                <div><span style={{ color:"#a0aec0" }}>Payment: </span>{viewing.payment_method || "—"}</div>
                                <div><span style={{ color:"#a0aec0" }}>Date: </span>{(viewing.order_date||viewing.created_at) ? new Date(viewing.order_date||viewing.created_at).toLocaleString() : "—"}</div>
                                {viewing.address && <div style={{ gridColumn:"span 2" }}><span style={{ color:"#a0aec0" }}>Address: </span>{viewing.address}</div>}
                                {viewing.notes   && <div style={{ gridColumn:"span 2" }}><span style={{ color:"#a0aec0" }}>Notes: </span><em style={{ color:"#718096" }}>{viewing.notes}</em></div>}
                            </div>
                        </div>

                        {/* Order items */}
                        <div style={{ marginBottom:16 }}>
                            <div style={{ fontSize:11, fontWeight:700, color:"#a0aec0", letterSpacing:".5px", marginBottom:8, fontFamily:"sans-serif" }}>ORDER ITEMS</div>
                            {items.length === 0 ? (
                                <p style={{ color:"#a0aec0", fontSize:13, fontFamily:"sans-serif" }}>No items found</p>
                            ) : (
                                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                                    <thead><tr style={{ borderBottom:"1px solid #e2e8f0", background:"#f7fafc" }}>
                                        {["Book","Qty","Unit Price","Subtotal"].map(h => (
                                            <th key={h} style={{ textAlign:h==="Book"?"left":"right", padding:"7px 10px", color:"#a0aec0", fontWeight:600, fontSize:11 }}>{h}</th>
                                        ))}
                                    </tr></thead>
                                    <tbody>
                                        {items.map((item, i) => {
                                            const book = getBook(item);
                                            return (
                                                <tr key={i} style={{ borderBottom: i < items.length-1 ? "1px solid #f7fafc" : "none" }}>
                                                    <td style={{ padding:"9px 10px" }}>
                                                        <div style={{ fontWeight:700, color:"#1C2233", fontSize:13, fontFamily:"Georgia,serif" }}>{book?.title || `Book #${item.book_id}`}</div>
                                                        {book?.author && <div style={{ fontSize:11, color:"#a0aec0", fontStyle:"italic" }}>{book.author}</div>}
                                                    </td>
                                                    <td style={{ padding:"9px 10px", textAlign:"right", color:"#718096" }}>× {item.quantity}</td>
                                                    <td style={{ padding:"9px 10px", textAlign:"right", color:"#4a5568" }}>${parseFloat(item.price||0).toFixed(2)}</td>
                                                    <td style={{ padding:"9px 10px", textAlign:"right", fontWeight:700, color:"#F07A1A" }}>${parseFloat(item.subtotal||(item.price*item.quantity)||0).toFixed(2)}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {/* Cost summary */}
                        <div style={{ background:"#f7fafc", borderRadius:8, padding:"12px 14px", marginBottom:16, fontFamily:"sans-serif", fontSize:13 }}>
                            <div style={{ fontSize:11, fontWeight:700, color:"#a0aec0", letterSpacing:".5px", marginBottom:8 }}>COST SUMMARY</div>
                            {parseFloat(viewing.subtotal||0)>0 && <div style={{ display:"flex", justifyContent:"space-between", color:"#718096", marginBottom:4 }}><span>Subtotal</span><span>${parseFloat(viewing.subtotal).toFixed(2)}</span></div>}
                            {parseFloat(viewing.shipping_fee||0)>0 && <div style={{ display:"flex", justifyContent:"space-between", color:"#718096", marginBottom:4 }}><span>Shipping</span><span>${parseFloat(viewing.shipping_fee).toFixed(2)}</span></div>}
                            {parseFloat(viewing.discount_amount||0)>0 && <div style={{ display:"flex", justifyContent:"space-between", color:"#48bb78", marginBottom:4 }}><span>Discount</span><span>−${parseFloat(viewing.discount_amount).toFixed(2)}</span></div>}
                            <div style={{ display:"flex", justifyContent:"space-between", fontWeight:800, color:"#1C2233", borderTop:"1px solid #e2e8f0", paddingTop:8, marginTop:4 }}>
                                <span>Total</span><span style={{ color:"#F07A1A" }}>${parseFloat(viewing.total_amount||0).toFixed(2)}</span>
                            </div>
                        </div>

                        {/* ── UPDATE ORDER STATUS ── */}
                        <div style={{ marginBottom:16, fontFamily:"sans-serif" }}>
                            <div style={{ fontSize:11, fontWeight:700, color:"#a0aec0", letterSpacing:".5px", marginBottom:8 }}>ORDER STATUS</div>
                            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                                {STATUSES.map(s => {
                                    const [sbg,stext] = STATUS_COLORS[s] || STATUS_COLORS.pending;
                                    const active = (viewing.status||"pending") === s;
                                    return (
                                        <button key={s} onClick={() => updateStatus(viewing.id, s)}
                                            style={{ padding:"7px 16px", borderRadius:20, border:`2px solid ${active ? stext : "#e2e8f0"}`, background:active ? sbg : "white", color:active ? stext : "#718096", fontWeight:active ? 700 : 400, cursor:"pointer", fontSize:12, textTransform:"capitalize" }}>
                                            {s}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* ── UPDATE PAYMENT STATUS ── */}
                        <div style={{ marginBottom:20, fontFamily:"sans-serif" }}>
                            <div style={{ fontSize:11, fontWeight:700, color:"#a0aec0", letterSpacing:".5px", marginBottom:8 }}>PAYMENT STATUS</div>
                            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                                {["unpaid","paid"].map(p => {
                                    const active = (viewing.payment_status||"unpaid") === p;
                                    const color  = p === "paid" ? "#276749" : "#742a2a";
                                    const bg     = p === "paid" ? "#f0fff4"  : "#fff5f5";
                                    return (
                                        <button key={p} onClick={() => updatePayment(viewing.id, p)}
                                            style={{ padding:"7px 20px", borderRadius:20, border:`2px solid ${active ? color : "#e2e8f0"}`, background:active ? bg : "white", color:active ? color : "#718096", fontWeight:active ? 700 : 400, cursor:"pointer", fontSize:12, textTransform:"capitalize" }}>
                                            {p === "paid" ? "✅ Paid" : "❌ Unpaid"}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div style={{ display:"flex", justifyContent:"flex-end" }}>
                            <button onClick={() => setViewing(null)} style={{ padding:"8px 20px", background:"#e2e8f0", border:"none", borderRadius:8, fontWeight:600, fontSize:13, cursor:"pointer" }}>Close</button>
                        </div>
                    </Modal>
                );
            })()}
        </div>
    );
}

/* ─────────────────────────────────────────────────── */
/* TAB: USERS                                           */
/* ─────────────────────────────────────────────────── */
function UsersTab() {
    const [users,   setUsers]   = useState([]);
    const [loading, setLoading] = useState(true);
    const [search,  setSearch]  = useState('');
    const [viewing, setViewing] = useState(null);
    const [toast,   setToast]   = useState(null);

    const showToast = (msg,type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),3000); };
    const load = () => { setLoading(true); axiosClient.get('/admin/users').then(res=>setUsers(toList(res))).finally(()=>setLoading(false)); };
    useEffect(load,[]);

    const doDelete  = (u) => { axiosClient.delete(`/admin/users/${u.id}`).then(()=>{load();showToast("User deleted");}).catch(()=>showToast("Failed","error")); };
    const doRestore = (u) => { axiosClient.post(`/admin/users/${u.id}/restore`).then(()=>{load();showToast("Restored!");}).catch(()=>showToast("Failed","error")); };
    const COLORS    = ["#F5C518","#F07A1A","#1ABFAA","#3D6FD4","#5B4FCF"];

    const filtered = users.filter(u => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));

    return (
        <div>
            <Toast toast={toast} />
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search users…" style={{ padding:"8px 14px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13,width:240,marginBottom:16 }} />
            {loading ? <div style={{ textAlign:"center",padding:60,color:"#a0aec0" }}>Loading…</div> : (
                <div style={{ background:"white",borderRadius:12,overflow:"hidden",boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                    <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
                        <thead><tr style={{ background:"#f7fafc",borderBottom:"2px solid #e2e8f0" }}>
                            {["User","Email","Phone","Role","Status","Actions"].map(h=><th key={h} style={{ textAlign:"left",padding:"10px 14px",color:"#718096",fontWeight:600,fontSize:12 }}>{h}</th>)}
                        </tr></thead>
                        <tbody>
                            {filtered.length===0 && <tr><td colSpan={6} style={{ textAlign:"center",padding:40,color:"#a0aec0" }}>No users</td></tr>}
                            {filtered.map(u=>(
                                <tr key={u.id} style={{ borderBottom:"1px solid #f7fafc",opacity:u.deleted_at?.5:1 }}>
                                    <td style={{ padding:"10px 14px" }}>
                                        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                                            <div style={{ width:32,height:32,borderRadius:"50%",background:COLORS[(u.name?.charCodeAt(0)||0)%COLORS.length],display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:800,fontSize:13,flexShrink:0 }}>{(u.name||"U")[0].toUpperCase()}</div>
                                            <span style={{ fontWeight:600,color:"#1C2233" }}>{u.name}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding:"10px 14px",color:"#718096" }}>{u.email}</td>
                                    <td style={{ padding:"10px 14px",color:"#718096" }}>{u.phone_number||"—"}</td>
                                    <td style={{ padding:"10px 14px" }}><span style={{ fontSize:11,fontWeight:700,padding:"2px 8px",borderRadius:10,color:u.role==='admin'?"#5B4FCF":"#3D6FD4",background:u.role==='admin'?"#faf5ff":"#ebf8ff",textTransform:"capitalize" }}>{u.role||"user"}</span></td>
                                    <td style={{ padding:"10px 14px" }}><span style={{ fontSize:11,fontWeight:700,padding:"2px 8px",borderRadius:10,color:u.deleted_at?"#fc8181":"#276749",background:u.deleted_at?"#fff5f5":"#f0fff4" }}>{u.deleted_at?"Deleted":"Active"}</span></td>
                                    <td style={{ padding:"10px 14px" }}>
                                        <div style={{ display:"flex",gap:5 }}>
                                            <Btn small onClick={()=>setViewing(u)} color="#718096">View</Btn>
                                            {!u.deleted_at?<Btn small onClick={()=>doDelete(u)} color="#fc8181">Del</Btn>:<Btn small onClick={()=>doRestore(u)} color="#48bb78">Restore</Btn>}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {viewing && (
                <Modal title="User Details" onClose={()=>setViewing(null)}>
                    <div style={{ display:"flex",alignItems:"center",gap:14,marginBottom:20 }}>
                        <div style={{ width:50,height:50,borderRadius:"50%",background:COLORS[(viewing.name?.charCodeAt(0)||0)%COLORS.length],display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:900,fontSize:20 }}>{(viewing.name||"U")[0].toUpperCase()}</div>
                        <div><div style={{ fontWeight:700,fontSize:16,color:"#1C2233" }}>{viewing.name}</div><div style={{ fontSize:12,color:"#718096" }}>{viewing.role||"user"}</div></div>
                    </div>
                    <Field label="Email"   value={viewing.email||""}        readOnly />
                    <Field label="Phone"   value={viewing.phone_number||""} readOnly />
                    <Field label="Address" value={viewing.address||""}      readOnly textarea />
                    <div style={{ display:"flex",justifyContent:"flex-end" }}><Btn onClick={()=>setViewing(null)} color="#718096">Close</Btn></div>
                </Modal>
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────────── */
/* TAB: ABOUT                                           */
/* ─────────────────────────────────────────────────── */
function AboutTab() {
    const [abouts,  setAbouts]  = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal,   setModal]   = useState(null);
    const [selected,setSelected]= useState(null);
    const [form,    setForm]    = useState({ title:"", description:"", vision:"", mission:"", address:"", phone:"", email:"", established_year:"", is_active:true });
    const [errors,  setErrors]  = useState(null);
    const [saving,  setSaving]  = useState(false);
    const [toast,   setToast]   = useState(null);

    const showToast = (msg,type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),3000); };
    const load = () => {
        setLoading(true);
        axiosClient.get('/admin/about').then(res => {
            const d = res.data;
            const list = Array.isArray(d) ? d
                : Array.isArray(d?.data?.data) ? d.data.data
                : Array.isArray(d?.data) ? d.data
                : (d?.data && typeof d.data === 'object') ? [d.data]
                : d?.id ? [d]
                : [];
            setAbouts(list);
        }).finally(() => setLoading(false));
    };
    useEffect(load,[]);

    const EMPTY = { title:"", description:"", vision:"", mission:"", address:"", phone:"", email:"", established_year:"", is_active:true };
    const openAdd  = () => { setForm(EMPTY); setErrors(null); setModal('add'); };
    const openEdit = (a) => { setSelected(a); setForm({ title:a.title||"", description:a.description||"", vision:a.vision||"", mission:a.mission||"", address:a.address||"", phone:a.phone||"", email:a.email||"", established_year:a.established_year||"", is_active:a.is_active }); setErrors(null); setModal('edit'); };
    const saveAdd  = () => { setSaving(true); setErrors(null); axiosClient.post('/admin/about',form).then(()=>{setModal(null);load();showToast("About created!");}).catch(e=>setErrors(e.response?.data?.errors||{e:["Failed"]})).finally(()=>setSaving(false)); };
    const saveEdit = () => { setSaving(true); setErrors(null); axiosClient.put(`/admin/about/${selected.id}`,form).then(()=>{setModal(null);load();showToast("About updated!");}).catch(e=>setErrors(e.response?.data?.errors||{e:["Failed"]})).finally(()=>setSaving(false)); };
    const doDelete = (a) => { axiosClient.delete(`/admin/about/${a.id}`).then(()=>{load();showToast("Deleted");}).catch(()=>showToast("Failed","error")); };

    return (
        <div>
            <Toast toast={toast} />
            <div style={{ display:"flex",justifyContent:"flex-end",marginBottom:16 }}>
                <Btn onClick={openAdd} color="#F07A1A">+ Add About Info</Btn>
            </div>
            {loading ? <div style={{ textAlign:"center",padding:60,color:"#a0aec0" }}>Loading…</div> : (
                <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
                    {abouts.length===0 && <div style={{ textAlign:"center",padding:40,color:"#a0aec0",background:"white",borderRadius:12 }}>No about records yet</div>}
                    {abouts.map(a=>(
                        <div key={a.id} style={{ background:"white",borderRadius:12,padding:24,boxShadow:"0 1px 8px rgba(0,0,0,.06)",borderLeft:`4px solid ${a.is_active?"#48bb78":"#e2e8f0"}` }}>
                            <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12 }}>
                                <div style={{ flex:1 }}>
                                    <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:6 }}>
                                        <h3 style={{ fontSize:16,fontWeight:700,color:"#1C2233",margin:0 }}>{a.title}</h3>
                                        {a.is_active && <span style={{ fontSize:11,fontWeight:700,background:"#f0fff4",color:"#276749",padding:"2px 8px",borderRadius:10 }}>Active</span>}
                                        {a.established_year && <span style={{ fontSize:11,color:"#a0aec0",fontFamily:"sans-serif" }}>Est. {a.established_year}</span>}
                                    </div>
                                    <p style={{ fontSize:13,color:"#718096",margin:"0 0 10px",lineHeight:1.6 }}>{a.description?.slice(0,180)}{a.description?.length>180?"…":""}</p>
                                    <div style={{ display:"flex",gap:16,flexWrap:"wrap",fontSize:12,color:"#a0aec0",fontFamily:"sans-serif" }}>
                                        {a.email   && <span>✉️ {a.email}</span>}
                                        {a.phone   && <span>📞 {a.phone}</span>}
                                        {a.address && <span>📍 {a.address}</span>}
                                    </div>
                                </div>
                                <div style={{ display:"flex",gap:6,flexShrink:0 }}>
                                    <Btn small onClick={()=>openEdit(a)} color="#3D6FD4">Edit</Btn>
                                    <Btn small onClick={()=>doDelete(a)} color="#fc8181">Del</Btn>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {(modal==='add'||modal==='edit') && (
                <Modal title={modal==='add'?"Add About Info":"Edit About Info"} onClose={()=>setModal(null)}>
                    {errors && <div style={{ background:"#fff5f5",border:"1px solid #fc8181",borderRadius:8,padding:"8px 12px",marginBottom:14 }}>{Object.values(errors).map((e,i)=><p key={i} style={{ color:"#c53030",fontSize:12,margin:"2px 0" }}>{e[0]}</p>)}</div>}
                    <Field label="Title *"           value={form.title}            onChange={v=>setForm(f=>({...f,title:v}))}            placeholder="e.g. About The Grade A Book Shop" />
                    <Field label="Description *"     value={form.description}      onChange={v=>setForm(f=>({...f,description:v}))}      placeholder="Main description" textarea />
                    <Field label="Vision"            value={form.vision}           onChange={v=>setForm(f=>({...f,vision:v}))}           placeholder="Our vision…" textarea />
                    <Field label="Mission"           value={form.mission}          onChange={v=>setForm(f=>({...f,mission:v}))}          placeholder="Our mission…" textarea />
                    <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                        <Field label="Phone"         value={form.phone}            onChange={v=>setForm(f=>({...f,phone:v}))}            placeholder="012 345 678" />
                        <Field label="Email"         value={form.email}            onChange={v=>setForm(f=>({...f,email:v}))}            placeholder="info@shop.com" type="email" />
                    </div>
                    <Field label="Address"           value={form.address}          onChange={v=>setForm(f=>({...f,address:v}))}          placeholder="Street, City" />
                    <Field label="Established Year"  value={form.established_year} onChange={v=>setForm(f=>({...f,established_year:v}))} placeholder="e.g. 2020" type="number" />
                    <div style={{
                    marginBottom: 14,
                    display: "flex",
                    alignItems: "center",
                    gap: 8
                    }}>
                        <input
                            type="checkbox"
                            checked={!!form.is_active}
                            onChange={({ target }) =>
                            setForm(f => ({ ...f, is_active: target.checked }))
                            }
                            style={{
                            width: 18,
                            height: 18,
                            accentColor: "#6366f1",
                            cursor: "pointer"
                            }}
                        />

                        <label style={{
                            fontSize: 14,
                            fontWeight: 500,
                            color: "#374151",
                            cursor: "pointer",
                        }}> Shown on About page</label>
                    </div>
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end" }}><Btn onClick={()=>setModal(null)} color="#718096">Cancel</Btn><Btn onClick={modal==='add'?saveAdd:saveEdit} disabled={saving}>{saving?"Saving…":modal==='add'?"Create":"Save Changes"}</Btn></div>
                </Modal>
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────────── */
/* TAB: CONTACTS (Messages)                             */
/* ─────────────────────────────────────────────────── */
function ContactsTab() {
    const [contacts,  setContacts]  = useState([]);
    const [stats,     setStats]     = useState({ total:0, pending:0, read:0, replied:0 });
    const [loading,   setLoading]   = useState(true);
    const [filter,    setFilter]    = useState('');
    const [viewing,   setViewing]   = useState(null);
    const [replyText, setReplyText] = useState('');
    const [replying,  setReplying]  = useState(false);
    const [toast,     setToast]     = useState(null);

    const showToast = (msg, type='success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

    const load = () => {
        setLoading(true);
        Promise.all([
            axiosClient.get('/admin/contacts'),
            axiosClient.get('/admin/contacts/stats'),
        ])
        .then(([cRes, sRes]) => {
            const cd = cRes.data;
            const list = Array.isArray(cd) ? cd
                : Array.isArray(cd?.data?.data) ? cd.data.data
                : Array.isArray(cd?.data) ? cd.data
                : [];
            setContacts(list);
            setStats(sRes.data?.data || sRes.data || {});
        })
        .finally(() => setLoading(false));
    };
    useEffect(load, []);

    const viewMsg = (c) => {
        axiosClient.get(`/admin/contacts/${c.id}`)
            .then(res => {
                const d = res.data;
                const contact = d?.data?.data && typeof d.data.data === 'object' && !Array.isArray(d.data.data) ? d.data.data
                    : d?.data && typeof d.data === 'object' && !Array.isArray(d.data) ? d.data
                    : d;
                setViewing(contact);
                setReplyText(contact.reply_message || '');
                load();
            })
            .catch(() => { setViewing(c); setReplyText(c.reply_message || ''); });
    };

    const submitReply = () => {
        if (!replyText.trim() || replyText.trim().length < 5) {
            showToast("Reply must be at least 5 characters.", "error");
            return;
        }
        setReplying(true);
        axiosClient.post(`/admin/contacts/${viewing.id}/reply`, { reply_message: replyText })
            .then(() => {
                showToast(viewing.reply_message ? "Reply updated & resent!" : "Reply sent!");
                setViewing(null);
                setReplyText('');
                load();
            })
            .catch(err => {
                const msg = err.response?.data?.message
                    || Object.values(err.response?.data?.errors || {})?.[0]?.[0]
                    || "Failed to send reply.";
                showToast(msg, "error");
            })
            .finally(() => setReplying(false));
    };

    const doDelete = (id) => {
        axiosClient.delete(`/admin/contacts/${id}`)
            .then(() => { showToast("Deleted"); load(); setViewing(null); setReplyText(''); })
            .catch(() => showToast("Failed", "error"));
    };

    const STATUS_COLORS = { pending:["#faf5ff","#5B4FCF"], read:["#ebf8ff","#3D6FD4"], replied:["#f0fff4","#276749"] };
    const filtered = filter ? contacts.filter(c => c.status === filter) : contacts;

    return (
        <div>
            <Toast toast={toast} />

            {/* Stats */}
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:12,marginBottom:20 }}>
                {[["📬","Total",stats.total,"#3D6FD4"],["🕐","Pending",stats.pending,"#5B4FCF"],["👁","Read",stats.read,"#F07A1A"],["✅","Replied",stats.replied,"#1ABFAA"]].map(([icon,label,val,color])=>(
                    <div key={label} style={{ background:"white",borderRadius:10,padding:"14px 16px",boxShadow:"0 1px 6px rgba(0,0,0,.06)",borderLeft:`3px solid ${color}` }}>
                        <div style={{ fontSize:18,marginBottom:4 }}>{icon}</div>
                        <div style={{ fontSize:22,fontWeight:800,color:"#1C2233" }}>{val||0}</div>
                        <div style={{ fontSize:11,color:"#718096",fontFamily:"sans-serif" }}>{label}</div>
                    </div>
                ))}
            </div>

            {/* Filter pills */}
            <div style={{ display:"flex",gap:8,marginBottom:16,flexWrap:"wrap" }}>
                {[["All",""],["Pending","pending"],["Read","read"],["Replied","replied"]].map(([label,val])=>(
                    <button key={val} onClick={()=>setFilter(val)} style={{ padding:"6px 14px",borderRadius:20,border:"none",background:filter===val?"#1C2233":"#e2e8f0",color:filter===val?"white":"#4a5568",fontWeight:filter===val?700:400,cursor:"pointer",fontSize:12,fontFamily:"sans-serif" }}>{label}</button>
                ))}
            </div>

            {/* Table */}
            {loading ? <div style={{ textAlign:"center",padding:60,color:"#a0aec0" }}>Loading…</div> : (
                <div style={{ background:"white",borderRadius:12,overflow:"hidden",boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                    <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
                        <thead><tr style={{ background:"#f7fafc",borderBottom:"2px solid #e2e8f0" }}>
                            {["Name","Email","Subject","Status","Date","Actions"].map(h=>(
                                <th key={h} style={{ textAlign:"left",padding:"10px 14px",color:"#718096",fontWeight:600,fontSize:12 }}>{h}</th>
                            ))}
                        </tr></thead>
                        <tbody>
                            {filtered.length===0 && <tr><td colSpan={6} style={{ textAlign:"center",padding:40,color:"#a0aec0" }}>No messages</td></tr>}
                            {filtered.map(c => {
                                const [bg,text] = STATUS_COLORS[c.status] || STATUS_COLORS.pending;
                                return (
                                    <tr key={c.id} style={{ borderBottom:"1px solid #f7fafc",fontWeight:c.status==='pending'?700:400 }}>
                                        <td style={{ padding:"10px 14px",color:"#1C2233" }}>{c.name}</td>
                                        <td style={{ padding:"10px 14px",color:"#718096" }}>{c.email}</td>
                                        <td style={{ padding:"10px 14px",color:"#4a5568",maxWidth:200,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{c.subject}</td>
                                        <td style={{ padding:"10px 14px" }}>
                                            <span style={{ fontSize:11,fontWeight:700,padding:"2px 8px",borderRadius:10,background:bg,color:text,textTransform:"capitalize" }}>{c.status}</span>
                                        </td>
                                        <td style={{ padding:"10px 14px",color:"#a0aec0",fontSize:12 }}>{c.created_at ? new Date(c.created_at).toLocaleDateString() : "-"}</td>
                                        <td style={{ padding:"10px 14px" }}>
                                            <div style={{ display:"flex",gap:5 }}>
                                                <Btn small onClick={()=>viewMsg(c)} color="#3D6FD4">View</Btn>
                                                <Btn small onClick={()=>doDelete(c.id)} color="#fc8181">Del</Btn>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ── View + Reply modal ── */}
            {viewing && (
                <Modal title="📩 Message Details" onClose={()=>{ setViewing(null); setReplyText(''); }}>

                    {/* Sender meta */}
                    <div style={{ marginBottom:16,padding:"12px 16px",background:"#f7fafc",borderRadius:8,fontFamily:"sans-serif" }}>
                        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,fontSize:13 }}>
                            <div><span style={{ color:"#a0aec0",fontWeight:600 }}>FROM: </span><span style={{ color:"#1C2233",fontWeight:700 }}>{viewing.name}</span></div>
                            <div><span style={{ color:"#a0aec0",fontWeight:600 }}>EMAIL: </span><a href={`mailto:${viewing.email}`} style={{ color:"#3D6FD4",textDecoration:"none" }}>{viewing.email}</a></div>
                            {viewing.phone && <div><span style={{ color:"#a0aec0",fontWeight:600 }}>PHONE: </span>{viewing.phone}</div>}
                            <div><span style={{ color:"#a0aec0",fontWeight:600 }}>DATE: </span>{viewing.created_at ? new Date(viewing.created_at).toLocaleString() : "-"}</div>
                        </div>
                    </div>

                    {/* Subject */}
                    <div style={{ marginBottom:14 }}>
                        <div style={{ fontSize:11,fontWeight:700,color:"#a0aec0",textTransform:"uppercase",letterSpacing:".5px",marginBottom:5,fontFamily:"sans-serif" }}>Subject</div>
                        <div style={{ fontSize:15,fontWeight:700,color:"#1C2233" }}>{viewing.subject}</div>
                    </div>

                    {/* User's message */}
                    <div style={{ marginBottom:20 }}>
                        <div style={{ fontSize:11,fontWeight:700,color:"#a0aec0",textTransform:"uppercase",letterSpacing:".5px",marginBottom:6,fontFamily:"sans-serif" }}>Message</div>
                        <div style={{ fontSize:13,color:"#4a5568",lineHeight:1.75,background:"#f7fafc",padding:14,borderRadius:8,fontFamily:"sans-serif",whiteSpace:"pre-wrap" }}>{viewing.message}</div>
                    </div>

                    {/* Previous reply — shown if already replied */}
                    {viewing.reply_message && (
                        <div style={{ marginBottom:20 }}>
                            <div style={{ fontSize:11,fontWeight:700,color:"#276749",textTransform:"uppercase",letterSpacing:".5px",marginBottom:6,fontFamily:"sans-serif" }}>✅ Previous Reply</div>
                            <div style={{ fontSize:13,color:"#276749",lineHeight:1.75,background:"#f0fff4",border:"1px solid #c6f6d5",padding:14,borderRadius:8,fontFamily:"sans-serif",whiteSpace:"pre-wrap" }}>{viewing.reply_message}</div>
                            <div style={{ fontSize:11,color:"#a0aec0",marginTop:5,fontFamily:"sans-serif" }}>
                                {viewing.replied_at && <>Sent on {new Date(viewing.replied_at).toLocaleString()}</>}
                                {viewing.repliedBy && <> · by <strong>{viewing.repliedBy.name}</strong></>}
                            </div>
                        </div>
                    )}

                    {/* ── Reply composer ── */}
                    <div style={{ marginBottom:20 }}>
                        {/* Divider */}
                        <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:12 }}>
                            <div style={{ flex:1,height:1,background:"#e2e8f0" }}/>
                            <span style={{ fontSize:11,fontWeight:700,color:"#718096",textTransform:"uppercase",letterSpacing:".5px",whiteSpace:"nowrap",fontFamily:"sans-serif" }}>
                                {viewing.reply_message ? "✏️ Edit & Resend Reply" : "✏️ Write a Reply"}
                            </span>
                            <div style={{ flex:1,height:1,background:"#e2e8f0" }}/>
                        </div>

                        {/* Reply-to badge */}
                        <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:10,padding:"7px 12px",background:"#ebf8ff",borderRadius:8,fontSize:12,color:"#2b6cb0",fontWeight:600,fontFamily:"sans-serif" }}>
                            <span>↩️</span>
                            <span>Replying to <strong>{viewing.name}</strong> &lt;{viewing.email}&gt;</span>
                        </div>

                        {/* Textarea */}
                        <textarea
                            value={replyText}
                            onChange={e => setReplyText(e.target.value)}
                            placeholder={`Write your reply to ${viewing.name}… (min 5 characters)`}
                            rows={5}
                            style={{
                                width:"100%", padding:"10px 12px",
                                border:"1px solid #bee3f8", borderRadius:8,
                                fontSize:13, boxSizing:"border-box",
                                resize:"vertical", fontFamily:"sans-serif",
                                lineHeight:1.65, background:"#f0f8ff", outline:"none",
                            }}
                        />
                        <div style={{ fontSize:11,marginTop:4,fontFamily:"sans-serif",color:replyText.length>0&&replyText.length<5?"#fc8181":"#a0aec0" }}>
                            {replyText.length} character{replyText.length!==1?"s":""}
                            {replyText.length>0&&replyText.length<5?" — need at least 5":""}
                        </div>

                        {/* Send button */}
                        <button
                            onClick={submitReply}
                            disabled={replying || replyText.trim().length < 5}
                            style={{
                                marginTop:10, width:"100%", padding:"10px 0",
                                background: replying || replyText.trim().length < 5
                                    ? "#cbd5e0"
                                    : "linear-gradient(90deg,#3D6FD4,#1ABFAA)",
                                color:"white", border:"none", borderRadius:8,
                                fontWeight:700, fontSize:13,
                                cursor: replying || replyText.trim().length < 5 ? "not-allowed" : "pointer",
                                transition:"opacity .2s",
                            }}
                        >
                            {replying ? "Sending…" : viewing.reply_message ? "✉️ Update & Resend Reply" : "✉️ Send Reply"}
                        </button>
                    </div>

                    {/* Footer actions */}
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end",borderTop:"1px solid #f0f0f0",paddingTop:14 }}>
                        <Btn onClick={()=>doDelete(viewing.id)} color="#fc8181">🗑 Delete</Btn>
                        <Btn onClick={()=>{ setViewing(null); setReplyText(''); }} color="#718096">Close</Btn>
                    </div>
                </Modal>
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────────── */
/* TABS CONFIG                                          */
/* ─────────────────────────────────────────────────── */
const TABS = [
    { id:"overview",   label:"📊 Overview" },
    { id:"books",      label:"📚 Books" },
    { id:"categories", label:"🏷 Categories" },
    { id:"orders",     label:"📦 Orders" },
    { id:"users",      label:"👤 Users" },
    { id:"about",      label:"📖 About" },
    { id:"contacts",   label:"✉️ Messages" },
];

/* ─────────────────────────────────────────────────── */
/* MAIN SETTINGS PAGE                                   */
/* ─────────────────────────────────────────────────── */
export default function Settings() {
    const { user } = useStateContext();
    const [tab, setTab] = useState("overview");

    if (!user?.id || user?.role !== 'admin') return <Navigate to="/shop" replace />;

    return (
        <div style={{ maxWidth:1200, margin:"0 auto", padding:"32px 24px", fontFamily:"'Segoe UI',sans-serif" }}>
            <div style={{ marginBottom:24 }}>
                <h1 style={{ fontSize:24, fontWeight:800, color:"#1C2233", margin:"0 0 4px" }}>⚙ Settings</h1>
                <p style={{ color:"#718096", fontSize:14, margin:0 }}>Manage your shop from here</p>
            </div>

            {/* Tab bar */}
            <div style={{ display:"flex", gap:0, borderBottom:"2px solid #e2e8f0", marginBottom:24, overflowX:"auto" }}>
                {TABS.map(t => (
                    <button key={t.id} onClick={()=>setTab(t.id)} style={{
                        padding:"12px 20px", background:"none", border:"none",
                        borderBottom: tab===t.id ? "3px solid #F07A1A" : "3px solid transparent",
                        color: tab===t.id ? "#F07A1A" : "#718096",
                        fontWeight: tab===t.id ? 700 : 400,
                        cursor:"pointer", fontSize:13, whiteSpace:"nowrap",
                        marginBottom:-2,
                    }}>
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Tab content */}
            {tab==="overview"   && <OverviewTab />}
            {tab==="books"      && <BooksTab />}
            {tab==="categories" && <CategoriesTab />}
            {tab==="orders"     && <OrdersTab />}
            {tab==="users"      && <UsersTab />}
            {tab==="about"      && <AboutTab />}
            {tab==="contacts"   && <ContactsTab />}
        </div>
    );
}

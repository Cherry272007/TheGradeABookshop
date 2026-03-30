import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axiosClient from '../../axios/axios-client';
import { useStateContext } from '../../contexts/ContextProvider';

const BRAND        = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";
const SPINE_COLORS = ["#F5C518","#F07A1A","#1ABFAA","#29B6D8","#3D6FD4","#5B4FCF"];
const API_BASE     = import.meta.env.VITE_API_BASE_URL;
const EMPTY        = { title:"", author:"", description:"", price:"", stock:"", category_id:"", status:"active" };

function Modal({ title, onClose, children }) {
    return (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.5)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:2000, padding:20 }}>
            <div style={{ background:"white", borderRadius:12, padding:28, width:"100%", maxWidth:500, maxHeight:"90vh", overflowY:"auto", boxShadow:"0 20px 60px rgba(0,0,0,.3)" }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
                    <h2 style={{ margin:0, fontSize:18, fontWeight:800, color:"#1C2233" }}>{title}</h2>
                    <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"#718096" }}>✕</button>
                </div>
                {children}
            </div>
        </div>
    );
}

function Field({ label, value, onChange, type="text", placeholder, textarea }) {
    return (
        <div style={{ marginBottom:14 }}>
            <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#4a5568", marginBottom:4 }}>{label}</label>
            {textarea
                ? <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={3}
                    style={{ width:"100%", padding:"9px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, boxSizing:"border-box", resize:"vertical" }} />
                : <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
                    style={{ width:"100%", padding:"9px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13, boxSizing:"border-box" }} />
            }
        </div>
    );
}

function BookCard({ book, isAdmin, onAddToCart, onBuyNow, onEdit, onDelete, onRestock }) {
    const color    = SPINE_COLORS[book.id % SPINE_COLORS.length];
    const coverUrl = book.cover_image_url
        ? (book.cover_image_url.startsWith('http') ? book.cover_image_url : book.cover_image_url)
        : null;

    return (
        <div style={{
            background:"white", borderRadius:12, overflow:"hidden",
            boxShadow:"0 2px 12px rgba(0,0,0,.08)",
            transition:"transform .2s, box-shadow .2s",
            display:"flex", flexDirection:"column", position:"relative",
        }}
            onMouseEnter={e => { e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow="0 8px 24px rgba(0,0,0,.15)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow="0 2px 12px rgba(0,0,0,.08)"; }}
        >
            {/* Entire card is clickable */}
            <Link to={`/shop/books/${book.id}`} style={{ position:"absolute",inset:0,zIndex:0 }} aria-label={`View ${book.title}`}/>

            {/* Cover */}
            <div style={{ height:240, position:"relative", background: coverUrl?"#f7fafc":`linear-gradient(135deg,${color}22,${color}44)`, display:"flex", alignItems:"center", justifyContent:"center", borderBottom:`4px solid ${color}`, overflow:"hidden" }}>
                {coverUrl
                    ? <img src={coverUrl} alt={book.title} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                    : <div style={{ width:80, height:110, background:color, borderRadius:"2px 8px 8px 2px", boxShadow:"4px 4px 12px rgba(0,0,0,.2)", display:"flex", alignItems:"center", justifyContent:"center", padding:8, textAlign:"center" }}>
                        <span style={{ color:"white", fontSize:10, fontWeight:700, lineHeight:1.3, fontFamily:"Georgia,serif", wordBreak:"break-word" }}>{book.title}</span>
                      </div>
                }
                {book.stock < 5 && book.stock > 0 && <div style={{ position:"absolute", top:8, right:8, zIndex:2, background:"#fc8181", color:"white", fontSize:10, fontWeight:700, padding:"2px 6px", borderRadius:6 }}>Low Stock</div>}
                {book.stock === 0 && <div style={{ position:"absolute", top:8, right:8, zIndex:2, background:"#718096", color:"white", fontSize:10, fontWeight:700, padding:"2px 6px", borderRadius:6 }}>Out of Stock</div>}
            </div>
            {/* Details button — sits at top of card body, above content */}
            <div style={{ padding:"10px 14px 0", position:"relative", zIndex:2 }}>
                <Link to={`/shop/books/${book.id}`} onClick={e=>e.stopPropagation()} style={{ display:"inline-block", padding:"5px 14px", background:"#f0f4f8", border:"1px solid #e2e8f0", borderRadius:20, fontSize:11, color:"#4a5568", fontWeight:700, textDecoration:"none" }}>🔍 Details</Link>
            </div>

            <div style={{ padding:"14px 16px", flex:1, display:"flex", flexDirection:"column", position:"relative", zIndex:1 }}>
                <div style={{ flex:1 }}>
                    <h3 style={{ fontSize:14, fontWeight:700, color:"#1C2233", margin:"0 0 4px", lineHeight:1.3, fontFamily:"Georgia,serif" }}>{book.title}</h3>
                    <p style={{ fontSize:12, color:"#718096", margin:"0 0 8px", fontStyle:"italic" }}>{book.author || "Unknown author"}</p>
                    {(book.category?.name || book._categoryName) && (
                        <span style={{ fontSize:11, background:`${color}22`, color, padding:"2px 8px", borderRadius:10, fontWeight:600 }}>
                            {book.category?.name || book._categoryName}
                        </span>
                    )}
                    {isAdmin && <div style={{ marginTop:6, fontSize:11, color:"#a0aec0", fontFamily:"sans-serif" }}>Stock: <strong style={{ color: book.stock<5?"#fc8181":"#48bb78" }}>{book.stock}</strong></div>}
                </div>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginTop:12 }}>
                    <span style={{ fontSize:18, fontWeight:800, color:"#F07A1A" }}>${parseFloat(book.price||0).toFixed(2)}</span>
                    {!isAdmin && (
                        <div style={{ display:"flex", gap:6, position:"relative", zIndex:2 }}>
                            <button onClick={e=>{e.stopPropagation();e.preventDefault();onAddToCart(book);}} disabled={book.stock===0}
                                style={{ padding:"5px 10px", background: book.stock===0?"#e2e8f0":"#1C2233", color: book.stock===0?"#a0aec0":"white", border:"none", borderRadius:6, fontSize:11, cursor: book.stock===0?"not-allowed":"pointer", fontWeight:600 }}>
                                {book.stock===0 ? "Sold Out" : "🛒 Cart"}
                            </button>
                            <button onClick={e=>{e.stopPropagation();e.preventDefault();onBuyNow(book);}} disabled={book.stock===0}
                                style={{ padding:"5px 10px", background: book.stock===0?"#e2e8f0":"#F07A1A", color: book.stock===0?"#a0aec0":"white", border:"none", borderRadius:6, fontSize:11, cursor: book.stock===0?"not-allowed":"pointer", fontWeight:700 }}>
                                {book.stock===0 ? "Out" : "Buy Now"}
                            </button>
                        </div>
                    )}
                </div>
                {/* Admin CRUD at bottom of card */}
                {isAdmin && (
                    <div style={{ marginTop:10, paddingTop:10, borderTop:"1px solid #f0f4f8", display:"flex", gap:5 }}>
                        <button onClick={e=>{ e.preventDefault(); e.stopPropagation(); onEdit(book); }}
                            style={{ flex:1, padding:"5px 0", background:"#3D6FD4", color:"white", border:"none", borderRadius:5, fontSize:11, fontWeight:700, cursor:"pointer" }}>✏ Edit</button>
                        <button onClick={e=>{ e.preventDefault(); e.stopPropagation(); onRestock(book); }}
                            style={{ flex:1, padding:"5px 0", background:"#1ABFAA", color:"white", border:"none", borderRadius:5, fontSize:11, fontWeight:700, cursor:"pointer" }}>📦 Stock</button>
                        <button onClick={e=>{ e.preventDefault(); e.stopPropagation(); onDelete(book); }}
                            style={{ flex:1, padding:"5px 0", background:"#e53e3e", color:"white", border:"none", borderRadius:5, fontSize:11, fontWeight:700, cursor:"pointer" }}>🗑 Del</button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function BooksPage() {
    const { user } = useStateContext();
    const isAdmin  = user?.role === 'admin';
    const navigate = useNavigate();

    const [books,      setBooks]      = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading,    setLoading]    = useState(true);
    const [cart,       setCart]       = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));
    const [toast,      setToast]      = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();

    const [modal,      setModal]      = useState(null);
    const [selected,   setSelected]   = useState(null);
    const [form,       setForm]       = useState(EMPTY);
    const [restockQty, setRestockQty] = useState(0);
    const [saving,     setSaving]     = useState(false);
    const [errors,     setErrors]     = useState(null);
    const [page,       setPage]       = useState(1);
    const [lastPage,   setLastPage]   = useState(1);
    const [total,      setTotal]      = useState(0);
    const [coverFile,    setCoverFile]    = useState(null);
    const [coverPreview, setCoverPreview] = useState(null);
    const coverFileRef = useRef(null);
    const fileRef      = useRef();

    const search    = searchParams.get('q')   || '';
    const catFilter = searchParams.get('cat') || '';

    const load = (pg = 1) => {
        setLoading(true);
        const params = new URLSearchParams({ page: pg });
        if (search)    params.set('search', search);
        if (catFilter) params.set('category_id', catFilter);
        Promise.all([
            axiosClient.get(`/books?${params}`),
            axiosClient.get('/categories')
        ])
            .then(([bRes, cRes]) => {
                const bd = bRes.data;
                // Server returns Laravel paginator: { data: [...], total, last_page, current_page }
                const rawBooks = Array.isArray(bd) ? bd : Array.isArray(bd?.data) ? bd.data : [];
                const rawCats  = (() => { const d=cRes.data; return Array.isArray(d)?d:Array.isArray(d?.data)?d.data:[]; })();
                const catMap = {};
                rawCats.forEach(c => { catMap[c.id] = c.name; });
                setBooks(rawBooks.map(b => ({ ...b, _categoryName: b.category?.name || catMap[b.category_id] || null })));
                setCategories(rawCats);
                setLastPage(bd?.last_page || 1);
                setTotal(bd?.total || rawBooks.length);
                setPage(bd?.current_page || pg);
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => { load(1); }, [search, catFilter]);

    const showToast = (msg, type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),2500); };

    const addToCart = (book) => {
        const existing = cart.find(i => i.id===book.id);
        const newCart  = existing ? cart.map(i=>i.id===book.id?{...i,qty:i.qty+1}:i) : [...cart,{...book,qty:1}];
        setCart(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
        showToast(`"${book.title}" added to cart!`);
    };

    const buyNow = (book) => {
        const existing = cart.find(i=>i.id===book.id);
        const newCart  = existing ? cart.map(i=>i.id===book.id?{...i,qty:i.qty+1}:i) : [...cart,{...book,qty:1}];
        setCart(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
        navigate('/shop/checkout');
    };

    const openEdit    = (b) => { setSelected(b); setForm({title:b.title,author:b.author||"",description:b.description||"",price:b.price,stock:b.stock,category_id:b.category_id||"",status:b.status||"active"}); setErrors(null); setCoverFile(null); setCoverPreview(b.cover_image_url||null); coverFileRef.current=null; setModal('edit'); };
    const openDelete  = (b) => { setSelected(b); setModal('delete'); };
    const openRestock = (b) => { setSelected(b); setRestockQty(0); setModal('restock'); };

    const buildFD = (f) => { const fd=new FormData(); Object.entries(f).forEach(([k,v])=>{ if(v!==''&&v!==null&&v!==undefined) fd.append(k,v); }); if(coverFileRef.current) fd.append('cover_image',coverFileRef.current); return fd; };

    const saveAdd = () => {
        setSaving(true); setErrors(null);
        axiosClient.post('/admin/books', buildFD(form), { headers:{'Content-Type':'multipart/form-data'} })
            .then(()=>{ setModal(null); load(page); showToast("Book added!"); })
            .catch(e=>setErrors(e.response?.data?.errors||{err:["Failed"]}))
            .finally(()=>setSaving(false));
    };

    const saveEdit = () => {
        setSaving(true); setErrors(null);
        axiosClient.post(`/admin/books/${selected.id}`, buildFD(form), { headers:{'Content-Type':'multipart/form-data'} })
            .then(()=>{ setModal(null); load(page); showToast("Book updated!"); })
            .catch(e=>setErrors(e.response?.data?.errors||{err:["Failed"]}))
            .finally(()=>setSaving(false));
    };

    const doDelete = () => {
        axiosClient.delete(`/admin/books/${selected.id}`)
            .then(()=>{ setModal(null); load(page); showToast("Book deleted"); })
            .catch(()=>showToast("Delete failed","error"));
    };

    const doRestock = () => {
        if (!restockQty || Number(restockQty)<=0) return;
        const newStock = Number(selected.stock)+Number(restockQty);
        const fd=new FormData();
        fd.append('title',selected.title); fd.append('author',selected.author||'');
        fd.append('description',selected.description||''); fd.append('price',selected.price);
        fd.append('stock',newStock); fd.append('category_id',selected.category_id||'');
        fd.append('status',selected.status||'active');
        axiosClient.post(`/admin/books/${selected.id}`,fd,{headers:{'Content-Type':'multipart/form-data'}})
            .then(()=>{ setModal(null); load(page); showToast(`Stock: ${selected.stock} → ${newStock}`); })
            .catch(()=>showToast("Restock failed","error"));
    };

    const setSearch = (v) => setSearchParams(p=>{ const n=new URLSearchParams(p); v?n.set('q',v):n.delete('q'); return n; });
    const setCat    = (v) => setSearchParams(p=>{ const n=new URLSearchParams(p); v?n.set('cat',v):n.delete('cat'); return n; });

    return (
        <div style={{ fontFamily:"Georgia, serif" }}>

            {/* Page header */}
            <div style={{ background:"#1C2233", padding:"32px 24px 28px", position:"relative" }}>
                <div style={{ position:"absolute", bottom:0, left:0, right:0, height:4, background:BRAND }} />
                <div style={{ maxWidth:1200, margin:"0 auto", display:"flex", alignItems:"flex-end", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
                    <div>
                        <h1 style={{ fontSize:32, fontWeight:900, color:"white", margin:"0 0 16px", letterSpacing:"-0.5px" }}>Our Books</h1>
                        <div style={{ display:"flex", maxWidth:480, gap:8 }}>
                            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by title or author…"
                                style={{ flex:1, padding:"10px 16px", borderRadius:8, border:"none", fontSize:14, outline:"none" }} />
                            {search && <button onClick={()=>setSearch('')} style={{ padding:"10px 14px", background:"#718096", color:"white", border:"none", borderRadius:8, cursor:"pointer", fontSize:13 }}>Clear</button>}
                        </div>
                    </div>
                    {isAdmin && (
                        <button onClick={()=>{ setForm(EMPTY); setErrors(null); setCoverFile(null); setCoverPreview(null); coverFileRef.current=null; setModal('add'); }}
                            style={{ padding:"10px 22px", background:"#F07A1A", color:"white", border:"none", borderRadius:8, fontWeight:700, cursor:"pointer", fontSize:14, marginBottom:4 }}>
                            + Add Book
                        </button>
                    )}
                </div>
            </div>

            {/* Category tabs */}
            <div style={{ background:"white", borderBottom:"1px solid #e2e8f0", padding:"0 24px", display:"flex", gap:0, overflowX:"auto" }}>
                {[{id:'',name:'All Books'},...categories].map(c => {
                    const count  = c.id==='' ? total : books.filter(b=>b.category_id===c.id||b.category_id===Number(c.id)).length;
                    const active = catFilter===String(c.id);
                    return (
                        <button key={c.id} onClick={()=>setCat(String(c.id))} style={{ padding:"14px 20px", background:"none", border:"none", borderBottom:active?"3px solid #F07A1A":"3px solid transparent", color:active?"#F07A1A":"#718096", fontWeight:active?700:400, cursor:"pointer", fontSize:13, whiteSpace:"nowrap", fontFamily:"sans-serif", display:"flex", alignItems:"center", gap:6 }}>
                            {c.name}
                            <span style={{ fontSize:10, fontWeight:700, padding:"1px 6px", borderRadius:10, background:active?"#F07A1A":"#e2e8f0", color:active?"white":"#718096" }}>{count}</span>
                        </button>
                    );
                })}
            </div>

            {/* Grid */}
            <div style={{ maxWidth:1200, margin:"0 auto", padding:"32px 24px" }}>
                {loading ? (
                    <div style={{ textAlign:"center", padding:80, color:"#a0aec0", fontFamily:"sans-serif" }}><div style={{ fontSize:32, marginBottom:12 }}>📚</div>Loading books…</div>
                ) : books.length===0 ? (
                    <div style={{ textAlign:"center", padding:80, color:"#a0aec0", fontFamily:"sans-serif" }}><div style={{ fontSize:32, marginBottom:12 }}>🔍</div>No books found</div>
                ) : (
                    <>
                        <p style={{ color:"#a0aec0", fontSize:13, marginBottom:20, fontFamily:"sans-serif" }}>
                            {total} book{total!==1?'s':''} found
                        </p>
                        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(200px, 1fr))", gap:20 }}>
                            {books.map(book=>(
                                <BookCard key={book.id} book={book} isAdmin={isAdmin}
                                    onAddToCart={addToCart} onBuyNow={buyNow} onEdit={openEdit} onDelete={openDelete} onRestock={openRestock} />
                            ))}
                        </div>
                        {lastPage > 1 && (
                            <div style={{ display:"flex", justifyContent:"center", alignItems:"center", gap:8, marginTop:32, fontFamily:"sans-serif", flexWrap:"wrap" }}>
                                <button onClick={()=>load(page-1)} disabled={page===1}
                                    style={{ padding:"7px 16px", borderRadius:8, border:"1px solid #e2e8f0", background:page===1?"#f7fafc":"white", color:page===1?"#cbd5e0":"#4a5568", cursor:page===1?"not-allowed":"pointer", fontWeight:600, fontSize:13 }}>← Prev</button>
                                {Array.from({length:lastPage},(_,i)=>i+1).map(n=>(
                                    <button key={n} onClick={()=>load(n)}
                                        style={{ width:36, height:36, borderRadius:8, border:"none", background:page===n?"#1C2233":"#f0f4f8", color:page===n?"white":"#4a5568", cursor:"pointer", fontWeight:page===n?700:400, fontSize:13 }}>{n}</button>
                                ))}
                                <button onClick={()=>load(page+1)} disabled={page===lastPage}
                                    style={{ padding:"7px 16px", borderRadius:8, border:"1px solid #e2e8f0", background:page===lastPage?"#f7fafc":"white", color:page===lastPage?"#cbd5e0":"#4a5568", cursor:page===lastPage?"not-allowed":"pointer", fontWeight:600, fontSize:13 }}>Next →</button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Toast */}
            {toast && (
                <div style={{ position:"fixed", bottom:24, right:24, background:toast.type==='error'?"#c53030":"#1C2233", color:"white", padding:"12px 20px", borderRadius:10, fontSize:14, fontFamily:"sans-serif", boxShadow:"0 8px 24px rgba(0,0,0,.3)", borderLeft:`4px solid ${toast.type==='error'?"#fc8181":"#F5C518"}`, zIndex:9999 }}>
                    {toast.type==='error'?"⚠️":"🛒"} {toast.msg}
                </div>
            )}

            {/* Admin Modals */}
            {(modal==='add'||modal==='edit') && (
                <Modal title={modal==='add'?"Add Book":"Edit Book"} onClose={()=>setModal(null)}>
                    {errors && <div style={{ background:"#fff5f5", border:"1px solid #fc8181", borderRadius:8, padding:"8px 12px", marginBottom:14 }}>{Object.values(errors).map((e,i)=><p key={i} style={{ color:"#c53030", fontSize:12, margin:"2px 0" }}>{Array.isArray(e)?e[0]:e}</p>)}</div>}
                    <div style={{ marginBottom:16 }}>
                        <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#4a5568", marginBottom:8 }}>Cover Image</label>
                        <div style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
                            <div onClick={()=>fileRef.current.click()} onMouseEnter={e=>e.currentTarget.style.borderColor="#F07A1A"} onMouseLeave={e=>e.currentTarget.style.borderColor="#cbd5e0"}
                                style={{ width:110, height:155, background:"#f0f4f8", borderRadius:6, overflow:"hidden", flexShrink:0, cursor:"pointer", border:"2px dashed #cbd5e0", display:"flex", alignItems:"center", justifyContent:"center", position:"relative", transition:"border-color .2s" }}>
                                {coverPreview ? <img src={coverPreview} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }}/> :
                                    <div style={{ textAlign:"center", color:"#a0aec0", fontSize:12, padding:8 }}>
                                        <div style={{ fontSize:28, marginBottom:4 }}>📚</div>
                                        <div style={{ fontWeight:600 }}>Click to upload</div>
                                        <div style={{ fontSize:10, marginTop:2 }}>JPG, PNG</div>
                                    </div>}
                                {coverPreview && <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.35)", opacity:0, transition:"opacity .2s", display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontSize:12, fontWeight:700 }} onMouseEnter={e=>e.currentTarget.style.opacity=1} onMouseLeave={e=>e.currentTarget.style.opacity=0}>✏ Change</div>}
                            </div>
                            <div style={{ flex:1, paddingTop:4 }}>
                                <button onClick={()=>fileRef.current.click()} style={{ display:"block", width:"100%", padding:"8px 0", background:"#F07A1A", color:"white", border:"none", borderRadius:7, fontSize:13, fontWeight:700, cursor:"pointer", marginBottom:8 }}>
                                    📁 {coverPreview?"Change Cover":"Upload Cover"}
                                </button>
                                {coverFile && <div style={{ fontSize:11, color:"#48bb78", fontWeight:600, marginBottom:4 }}>✓ {coverFile.name}</div>}
                                {!coverPreview && <div style={{ fontSize:11, color:"#a0aec0", lineHeight:1.5 }}>Portrait (3:4). Max 2MB.</div>}
                                {coverPreview && <button onClick={()=>{setCoverFile(null);coverFileRef.current=null;setCoverPreview(null);}} style={{ background:"none", border:"none", color:"#e53e3e", fontSize:12, cursor:"pointer", fontWeight:600, padding:0 }}>✕ Remove</button>}
                            </div>
                        </div>
                        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/jpg" style={{ display:"none" }}
                            onChange={e=>{ const f=e.target.files[0]; if(!f)return; setCoverFile(f); coverFileRef.current=f; const r=new FileReader(); r.onload=ev=>setCoverPreview(ev.target.result); r.readAsDataURL(f); }}/>
                    </div>
                    <Field label="Title *"     value={form.title}       onChange={v=>setForm(f=>({...f,title:v}))}       placeholder="Book title" />
                    <Field label="Author"      value={form.author}      onChange={v=>setForm(f=>({...f,author:v}))}      placeholder="Author name" />
                    <Field label="Description" value={form.description} onChange={v=>setForm(f=>({...f,description:v}))} placeholder="Short description" textarea />
                    <Field label="Price ($)"   value={form.price}       onChange={v=>setForm(f=>({...f,price:v}))}       type="number" placeholder="0.00" />
                    <Field label="Stock"       value={form.stock}       onChange={v=>setForm(f=>({...f,stock:v}))}       type="number" placeholder="0" />
                    <div style={{ marginBottom:14 }}>
                        <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#4a5568", marginBottom:4 }}>Category</label>
                        <select value={form.category_id} onChange={e=>setForm(f=>({...f,category_id:e.target.value}))} style={{ width:"100%", padding:"9px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13 }}>
                            <option value="">Select category</option>
                            {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div style={{ marginBottom:14 }}>
                        <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#4a5568", marginBottom:4 }}>Status</label>
                        <select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))} style={{ width:"100%", padding:"9px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:13 }}>
                            <option value="active">Active</option>
                            <option value="out of stock">Out of Stock</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
                        <button onClick={()=>setModal(null)} style={{ padding:"8px 18px", background:"#e2e8f0", border:"none", borderRadius:8, cursor:"pointer", fontWeight:600 }}>Cancel</button>
                        <button onClick={modal==='add'?saveAdd:saveEdit} disabled={saving} style={{ padding:"8px 18px", background:saving?"#cbd5e0":"#1C2233", color:"white", border:"none", borderRadius:8, cursor:saving?"not-allowed":"pointer", fontWeight:600 }}>
                            {saving?"Saving…":modal==='add'?"Add Book":"Save Changes"}
                        </button>
                    </div>
                </Modal>
            )}

            {modal==='delete' && selected && (
                <Modal title="Delete Book" onClose={()=>setModal(null)}>
                    <p style={{ color:"#718096", fontSize:14 }}>Delete "<strong>{selected.title}</strong>"? It can be restored from the admin panel.</p>
                    <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
                        <button onClick={()=>setModal(null)} style={{ padding:"8px 18px", background:"#e2e8f0", border:"none", borderRadius:8, cursor:"pointer", fontWeight:600 }}>Cancel</button>
                        <button onClick={doDelete} style={{ padding:"8px 18px", background:"#fc8181", color:"white", border:"none", borderRadius:8, cursor:"pointer", fontWeight:600 }}>Delete</button>
                    </div>
                </Modal>
            )}

            {modal==='restock' && selected && (
                <Modal title={`Restock: ${selected.title}`} onClose={()=>setModal(null)}>
                    <p style={{ color:"#718096", fontSize:13, marginBottom:12 }}>Current stock: <strong>{selected.stock}</strong></p>
                    <Field label="Add Quantity" value={restockQty} onChange={setRestockQty} type="number" placeholder="0" />
                    <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
                        <button onClick={()=>setModal(null)} style={{ padding:"8px 18px", background:"#e2e8f0", border:"none", borderRadius:8, cursor:"pointer", fontWeight:600 }}>Cancel</button>
                        <button onClick={doRestock} style={{ padding:"8px 18px", background:"#1ABFAA", color:"white", border:"none", borderRadius:8, cursor:"pointer", fontWeight:600 }}>Restock</button>
                    </div>
                </Modal>
            )}
        </div>
    );
}

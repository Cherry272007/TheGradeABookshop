import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../../axios/axios-client';
import { useStateContext } from '../../contexts/ContextProvider';

const BRAND        = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";
const SPINE_COLORS = ["#F5C518","#F07A1A","#1ABFAA","#29B6D8","#3D6FD4","#5B4FCF"];
const API_BASE     = import.meta.env.VITE_API_BASE_URL;
const toList = r => { const d=r.data; return Array.isArray(d)?d:Array.isArray(d?.data)?d.data:[]; };

/* ── Shared UI ── */
function Modal({ title, onClose, children, wide }) {
    return (
        <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,.55)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:3000,padding:20 }}>
            <div style={{ background:"white",borderRadius:16,padding:28,width:"100%",maxWidth:wide?680:500,maxHeight:"92vh",overflowY:"auto",boxShadow:"0 24px 80px rgba(0,0,0,.35)" }}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
                    <h2 style={{ margin:0,fontSize:17,fontWeight:800,color:"#1C2233" }}>{title}</h2>
                    <button onClick={onClose} style={{ background:"none",border:"none",fontSize:22,cursor:"pointer",color:"#a0aec0",lineHeight:1 }}>✕</button>
                </div>
                {children}
            </div>
        </div>
    );
}

function Field({ label, value, onChange, type="text", placeholder, textarea, readOnly }) {
    const base = { width:"100%",padding:"9px 12px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13,boxSizing:"border-box",background:readOnly?"#f7fafc":"white" };
    return (
        <div style={{ marginBottom:14 }}>
            <label style={{ display:"block",fontSize:12,fontWeight:700,color:"#718096",marginBottom:5,textTransform:"uppercase",letterSpacing:".4px" }}>{label}</label>
            {textarea ? <textarea value={value} onChange={e=>onChange&&onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly} rows={3} style={{ ...base,resize:"vertical",fontFamily:"inherit" }}/> : <input type={type} value={value} onChange={e=>onChange&&onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly} style={base}/>}
        </div>
    );
}

function Errors({ errors }) {
    if (!errors) return null;
    return <div style={{ background:"#fff5f5",border:"1px solid #fc8181",borderRadius:8,padding:"10px 14px",marginBottom:14,fontSize:13,color:"#c53030" }}>{Object.values(errors).map((e,i)=><div key={i}>⚠ {Array.isArray(e)?e[0]:e}</div>)}</div>;
}

function SaveBtn({ onClick, saving, label="Save Changes", color="#F07A1A" }) {
    return <button onClick={onClick} disabled={saving} style={{ padding:"9px 20px",background:saving?"#cbd5e0":color,color:"white",border:"none",borderRadius:8,fontWeight:700,fontSize:13,cursor:saving?"not-allowed":"pointer" }}>{saving?"Saving…":label}</button>;
}

function CancelBtn({ onClick }) {
    return <button onClick={onClick} style={{ padding:"9px 18px",background:"#e2e8f0",border:"none",borderRadius:8,fontWeight:600,fontSize:13,cursor:"pointer",color:"#4a5568" }}>Cancel</button>;
}

/* ── Admin edit-pen badge ── */
function EditBadge({ onClick, label="Edit" }) {
    return (
        <button onClick={onClick} style={{ position:"absolute",top:12,right:12,background:"rgba(240,122,26,.92)",color:"white",border:"none",borderRadius:6,padding:"5px 11px",fontSize:11,fontWeight:700,cursor:"pointer",backdropFilter:"blur(4px)",zIndex:10,display:"flex",alignItems:"center",gap:5 }}>
            ✏ {label}
        </button>
    );
}

/* ── Book card ── */
function BookCard({ book, isAdmin, onAddToCart, onBuyNow, onEdit, onDelete, onRestock }) {
    const color    = SPINE_COLORS[book.id % SPINE_COLORS.length];
    const coverUrl = book.cover_image_url || null;
    return (
        <div style={{ background:"white",borderRadius:12,overflow:"hidden",boxShadow:"0 2px 12px rgba(0,0,0,.08)",transition:"transform .18s,box-shadow .18s",display:"flex",flexDirection:"column",position:"relative" }}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.boxShadow="0 10px 28px rgba(0,0,0,.14)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="0 2px 12px rgba(0,0,0,.08)";}}>

            {/* Entire card is clickable — navigates to detail */}
            <Link to={`/shop/books/${book.id}`} style={{ position:"absolute",inset:0,zIndex:0 }} aria-label={`View ${book.title}`}/>

            <div style={{ height:240,position:"relative",background:coverUrl?"#f7fafc":`linear-gradient(135deg,${color}22,${color}44)`,display:"flex",alignItems:"center",justifyContent:"center",borderBottom:`4px solid ${color}`,overflow:"hidden" }}>
                {coverUrl ? <img src={coverUrl} alt={book.title} style={{ width:"100%",height:"100%",objectFit:"cover" }}/> : (
                    <div style={{ width:70,height:100,background:color,borderRadius:"2px 8px 8px 2px",boxShadow:"4px 4px 14px rgba(0,0,0,.22)",display:"flex",alignItems:"center",justifyContent:"center",padding:8,textAlign:"center" }}>
                        <span style={{ color:"white",fontSize:9,fontWeight:700,lineHeight:1.3,fontFamily:"Georgia,serif",wordBreak:"break-word" }}>{book.title}</span>
                    </div>
                )}
                {book.stock<5&&book.stock>0 && <div style={{ position:"absolute",top:8,right:8,zIndex:2,background:"#fc8181",color:"white",fontSize:10,fontWeight:700,padding:"2px 6px",borderRadius:6 }}>Low Stock</div>}
                {book.stock===0 && <div style={{ position:"absolute",top:8,right:8,zIndex:2,background:"#718096",color:"white",fontSize:10,fontWeight:700,padding:"2px 6px",borderRadius:6 }}>Out of Stock</div>}
            </div>
            {/* Details button */}
            <div style={{ padding:"10px 14px 0",position:"relative",zIndex:2 }}>
                <Link to={`/shop/books/${book.id}`} onClick={e=>e.stopPropagation()} style={{ display:"inline-block",padding:"5px 14px",background:"#f0f4f8",border:"1px solid #e2e8f0",borderRadius:20,fontSize:11,color:"#4a5568",fontWeight:700,textDecoration:"none" }}>🔍 Details</Link>
            </div>

            <div style={{ padding:"14px 16px",flex:1,display:"flex",flexDirection:"column",position:"relative",zIndex:1 }}>
                <div style={{ flex:1 }}>
                    <h3 style={{ fontSize:14,fontWeight:700,color:"#1C2233",margin:"0 0 4px",lineHeight:1.3,fontFamily:"Georgia,serif" }}>{book.title}</h3>
                    <p style={{ fontSize:12,color:"#718096",margin:"0 0 8px",fontStyle:"italic" }}>{book.author||"Unknown author"}</p>
                    {(book.category?.name||book._catName) && <span style={{ fontSize:11,background:`${color}22`,color,padding:"2px 8px",borderRadius:10,fontWeight:600 }}>{book.category?.name||book._catName}</span>}
                </div>
                <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:12 }}>
                    <span style={{ fontSize:18,fontWeight:800,color:"#F07A1A" }}>${parseFloat(book.price||0).toFixed(2)}</span>
                    {!isAdmin && (
                        <div style={{ display:"flex",gap:6,position:"relative",zIndex:2 }}>
                            <button onClick={e=>{e.stopPropagation();e.preventDefault();onAddToCart(book);}} disabled={book.stock===0} style={{ padding:"5px 10px",background:book.stock===0?"#e2e8f0":"#1C2233",color:book.stock===0?"#a0aec0":"white",border:"none",borderRadius:6,fontSize:11,cursor:book.stock===0?"not-allowed":"pointer",fontWeight:600 }}>{book.stock===0?"Sold Out":"🛒 Cart"}</button>
                            <button onClick={e=>{e.stopPropagation();e.preventDefault();onBuyNow(book);}} disabled={book.stock===0} style={{ padding:"5px 10px",background:book.stock===0?"#e2e8f0":"#F07A1A",color:book.stock===0?"#a0aec0":"white",border:"none",borderRadius:6,fontSize:11,cursor:book.stock===0?"not-allowed":"pointer",fontWeight:700 }}>{book.stock===0?"Out":"Buy Now"}</button>
                        </div>
                    )}
                </div>
                {/* Admin CRUD at bottom of card */}
                {isAdmin && (
                    <div style={{ marginTop:10,paddingTop:10,borderTop:"1px solid #f0f4f8",display:"flex",gap:5 }}>
                        <button onClick={e=>{e.preventDefault();onEdit(book);}} style={{ flex:1,padding:"5px 0",background:"#3D6FD4",color:"white",border:"none",borderRadius:5,fontSize:11,fontWeight:700,cursor:"pointer" }}>✏ Edit</button>
                        <button onClick={e=>{e.preventDefault();onRestock(book);}} style={{ flex:1,padding:"5px 0",background:"#1ABFAA",color:"white",border:"none",borderRadius:5,fontSize:11,fontWeight:700,cursor:"pointer" }}>📦 Stock</button>
                        <button onClick={e=>{e.preventDefault();onDelete(book);}} style={{ flex:1,padding:"5px 0",background:"#e53e3e",color:"white",border:"none",borderRadius:5,fontSize:11,fontWeight:700,cursor:"pointer" }}>🗑 Del</button>
                    </div>
                )}
            </div>
        </div>
    );
}

const EMPTY_BOOK = { title:"",author:"",description:"",price:"",stock:"",category_id:"",status:"active" };

export default function Home() {
    const { user } = useStateContext();
    const isAdmin  = user?.role === 'admin';
    const navigate = useNavigate();
    const fileRef  = useRef();

    const [books,      setBooks]      = useState([]);
    const [categories, setCategories] = useState([]);
    const [about,      setAbout]      = useState(null);
    const [loading,    setLoading]    = useState(true);
    const [search,     setSearch]     = useState('');
    const [catFilter,  setCatFilter]  = useState('');
    const [cart,       setCart]       = useState(() => JSON.parse(localStorage.getItem('cart')||'[]'));
    const [toast,      setToast]      = useState(null);

    // modals
    const [modal,      setModal]    = useState(null);
    const [selected,   setSelected] = useState(null);
    const [bookForm,   setBookForm] = useState(EMPTY_BOOK);
    const [heroForm,   setHeroForm] = useState({ title:"",description:"",vision:"",mission:"",address:"",phone:"",email:"",established_year:"" });
    const [coverFile,  setCoverFile]  = useState(null);
    const coverFileRef = useRef(null);
    const [coverPrev,  setCoverPrev]  = useState(null);
    const [restockQty, setRestockQty] = useState(0);
    const [saving,     setSaving]   = useState(false);
    const [errors,     setErrors]   = useState(null);
    const [page,       setPage]      = useState(1);
    const [lastPage,   setLastPage]  = useState(1);
    const [total,      setTotal]     = useState(0);

    const showToast = (msg,type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),2500); };

    const load = (pg=1) => {
        setLoading(true);
        const params = new URLSearchParams({ page: pg });
        if (search)    params.set('search', search);
        if (catFilter) params.set('category_id', catFilter);
        Promise.all([axiosClient.get(`/books?${params}`), axiosClient.get('/categories'), axiosClient.get('/about').catch(()=>({data:null}))])
            .then(([bRes,cRes,aRes]) => {
                const bd = bRes.data;
                const rawBooks = Array.isArray(bd)?bd:Array.isArray(bd?.data)?bd.data:[];
                const rawCats = toList(cRes);
                const catMap  = {}; rawCats.forEach(c=>{catMap[c.id]=c.name;});
                setBooks(rawBooks.map(b=>({...b,_catName:b.category?.name||catMap[b.category_id]||null})));
                setLastPage(bd?.last_page || 1);
                setTotal(bd?.total || rawBooks.length);
                setPage(bd?.current_page || pg);
                setCategories(rawCats);
                const a = aRes.data?.data || aRes.data;
                if (a && a.title) {
                    setAbout(a);
                    setHeroForm({ title:a.title||"",description:a.description||"",vision:a.vision||"",mission:a.mission||"",address:a.address||"",phone:a.phone||"",email:a.email||"",established_year:a.established_year||"" });
                }
            })
            .finally(()=>setLoading(false));
    };
    useEffect(()=>{ load(1); },[search,catFilter]);

    const addToCart = (book) => {
        const existing = cart.find(i=>i.id===book.id);
        const newCart  = existing ? cart.map(i=>i.id===book.id?{...i,qty:i.qty+1}:i) : [...cart,{...book,qty:1}];
        setCart(newCart); localStorage.setItem('cart',JSON.stringify(newCart));
        showToast(`"${book.title}" added to cart!`);
    };

    // Buy Now — passes item via navigation state, never touches the cart
    const buyNow = (book) => {
        navigate('/shop/checkout', { state: { buyNowItem: { ...book, qty: 1 } } });
    };

    /* Book actions */
    const openAdd = () => { setBookForm(EMPTY_BOOK); setCoverFile(null); coverFileRef.current = null; setCoverPrev(null); setErrors(null); setModal('book-add'); };
    const openEdit = b => { setSelected(b); setBookForm({title:b.title,author:b.author||"",description:b.description||"",price:b.price,stock:b.stock,category_id:b.category_id||"",status:b.status||"active"}); setCoverFile(null); coverFileRef.current = null; setCoverPrev(b.cover_image_url || null); setErrors(null); setModal('book-edit'); };
    const openDelete  = b => { setSelected(b); setModal('book-delete'); };
    const openRestock = b => { setSelected(b); setRestockQty(0); setModal('book-restock'); };

    const buildFD = (f) => {
        const fd = new FormData();
        Object.entries(f).forEach(([k,v]) => { if(v!==''&&v!==null&&v!==undefined) fd.append(k, v); });
        const cf = coverFileRef.current;
        if (cf) fd.append('cover_image', cf);
        console.log('[buildFD] cover_image:', cf?.name || 'none');
        for(let [k,v] of fd.entries()) console.log(' fd:', k, v);
        return fd;
    };

    const saveBook = (url) => {
        setSaving(true); setErrors(null);
        axiosClient.post(url, buildFD(bookForm), {headers:{'Content-Type':'multipart/form-data'}})
            .then(()=>{ setModal(null); load(); showToast(url.match(/\/\d+$/)?'Book updated!':'Book added! 🎉'); })
            .catch(e=>{
                const r = e.response?.data;
                const status = e.response?.status;
                if (status === 409) setErrors({ general: [r?.message || 'This book already exists.'] });
                else if (r?.errors) setErrors(r.errors);
                else setErrors({ general: [r?.message || 'Failed. Check all required fields.'] });
            })
            .finally(()=>setSaving(false));
    };
    const doDelete = () => axiosClient.delete(`/admin/books/${selected.id}`).then(()=>{setModal(null);load(page);showToast("Deleted");}).catch(()=>showToast("Failed","error"));
    const doRestock = () => {
        if(!restockQty||Number(restockQty)<=0) return;
        const ns=Number(selected.stock)+Number(restockQty);
        const fd=new FormData(); ['title','author','description','price','category_id','status'].forEach(k=>fd.append(k,selected[k]||'')); fd.append('stock',ns);
        axiosClient.post(`/admin/books/${selected.id}`,fd,{headers:{'Content-Type':'multipart/form-data'}}).then(()=>{setModal(null);load(page);showToast(`Stock +${restockQty} → ${ns}`);}).catch(()=>showToast("Failed","error"));
    };

    /* Hero / About edit */
    const openHero = () => { setErrors(null); setModal('hero'); };
    const saveHero = () => {
        setSaving(true); setErrors(null);
        const payload = { ...heroForm, is_active: true };
        const req = about ? axiosClient.put(`/admin/about/${about.id}`,payload) : axiosClient.post('/admin/about',payload);
        req.then(()=>{setModal(null);load(page);showToast("Hero updated!");}).catch(e=>setErrors(e.response?.data?.errors||{e:["Failed"]})).finally(()=>setSaving(false));
    };

    const BF = (k,v) => setBookForm(f=>({...f,[k]:v}));
    const HF = (k,v) => setHeroForm(f=>({...f,[k]:v}));

    return (
        <div style={{ fontFamily:"Georgia,serif" }}>

            {/* ══ HERO ══ */}
            <div style={{ background:"#1C2233",padding:"60px 24px",textAlign:"center",position:"relative",overflow:"hidden" }}>
                <div style={{ position:"absolute",bottom:0,left:0,right:0,height:4,background:BRAND }}/>
                {isAdmin && <EditBadge onClick={openHero} label="Edit Hero & About"/>}
                <h1 style={{ fontSize:"clamp(26px,5vw,50px)",fontWeight:900,color:"white",margin:"0 0 10px",letterSpacing:"-1px" }}>
                    {about?.title || "Discover Your Next"}
                </h1>
                <h1 style={{ fontSize:"clamp(26px,5vw,50px)",fontWeight:900,background:BRAND,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",margin:"0 0 18px",letterSpacing:"-1px" }}>
                    Help You Succeed
                </h1>
                <p style={{ color:"#8892a4",fontSize:16,maxWidth:480,margin:"0 auto 32px",fontStyle:"italic",fontFamily:"sans-serif" }}>
                    {about?.description?.split('\n')[0] || "Curated titles, unbeatable prices. Your local Grade A bookshop."}
                </p>
                <div style={{ display:"flex",maxWidth:480,margin:"0 auto",gap:8 }}>
                    <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by title or author…"
                        style={{ flex:1,padding:"12px 18px",borderRadius:8,border:"none",fontSize:14,outline:"none" }}/>
                    <button style={{ padding:"12px 20px",background:"#F07A1A",color:"white",border:"none",borderRadius:8,fontWeight:700,cursor:"pointer",fontSize:14 }}>Search</button>
                </div>
            </div>

            {/* ══ CATEGORY TABS ══ */}
            <div style={{ background:"white",borderBottom:"1px solid #e2e8f0",padding:"0 24px",display:"flex",gap:0,overflowX:"auto" }}>
                {[{id:'',name:'All Books'},...categories].map(c=>(
                    <button key={c.id} onClick={()=>setCatFilter(String(c.id))} style={{ padding:"14px 20px",background:"none",border:"none",borderBottom:catFilter===String(c.id)?"3px solid #F07A1A":"3px solid transparent",color:catFilter===String(c.id)?"#F07A1A":"#718096",fontWeight:catFilter===String(c.id)?700:400,cursor:"pointer",fontSize:13,whiteSpace:"nowrap",fontFamily:"sans-serif" }}>
                        {c.name}
                    </button>
                ))}
            </div>

            {/* ══ BOOKS GRID ══ */}
            <div style={{ maxWidth:1200,margin:"0 auto",padding:"32px 24px" }}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18 }}>
                    <p style={{ color:"#a0aec0",fontSize:13,margin:0,fontFamily:"sans-serif" }}>{loading?"Loading…":`${total} book${total!==1?'s':''} found`}</p>
                    {isAdmin && (
                        <button onClick={openAdd} style={{ padding:"8px 18px",background:"#F07A1A",color:"white",border:"none",borderRadius:8,fontWeight:700,fontSize:13,cursor:"pointer" }}>+ Add Book</button>
                    )}
                </div>
                {!loading && books.length===0 && <div style={{ textAlign:"center",padding:80,color:"#a0aec0",fontFamily:"sans-serif" }}>No books found</div>}
                <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:20 }}>
                    {books.map(book=>(
                        <BookCard key={book.id} book={book} isAdmin={isAdmin} onAddToCart={addToCart} onBuyNow={buyNow} onEdit={openEdit} onDelete={openDelete} onRestock={openRestock}/>
                    ))}
                </div>

                {/* Pagination */}
                {lastPage > 1 && (
                    <div style={{ display:"flex",justifyContent:"center",alignItems:"center",gap:8,marginTop:32,fontFamily:"sans-serif",flexWrap:"wrap" }}>
                        <button onClick={()=>load(page-1)} disabled={page===1}
                            style={{ padding:"7px 16px",borderRadius:8,border:"1px solid #e2e8f0",background:page===1?"#f7fafc":"white",color:page===1?"#cbd5e0":"#4a5568",cursor:page===1?"not-allowed":"pointer",fontWeight:600,fontSize:13 }}>← Prev</button>
                        {Array.from({length:lastPage},(_,i)=>i+1).map(n=>(
                            <button key={n} onClick={()=>load(n)}
                                style={{ width:36,height:36,borderRadius:8,border:"none",background:page===n?"#1C2233":"#f0f4f8",color:page===n?"white":"#4a5568",cursor:"pointer",fontWeight:page===n?700:400,fontSize:13 }}>{n}</button>
                        ))}
                        <button onClick={()=>load(page+1)} disabled={page===lastPage}
                            style={{ padding:"7px 16px",borderRadius:8,border:"1px solid #e2e8f0",background:page===lastPage?"#f7fafc":"white",color:page===lastPage?"#cbd5e0":"#4a5568",cursor:page===lastPage?"not-allowed":"pointer",fontWeight:600,fontSize:13 }}>Next →</button>
                    </div>
                )}
            </div>

            {/* Toast */}
            {toast && (
                <div style={{ position:"fixed",bottom:24,right:24,background:toast.type==='error'?"#c53030":"#1C2233",color:"white",padding:"12px 20px",borderRadius:10,fontSize:14,fontFamily:"sans-serif",boxShadow:"0 8px 24px rgba(0,0,0,.3)",borderLeft:`4px solid ${toast.type==='error'?"#fc8181":"#F5C518"}`,zIndex:9999 }}>
                    {toast.type==='error'?"⚠️":"🛒"} {toast.msg}
                </div>
            )}

            {/* ══ MODALS ══ */}

            {/* Hero/About Edit */}
            {modal==='hero' && (
                <Modal title="✏ Edit Hero & About Info" onClose={()=>setModal(null)} wide>
                    <p style={{ color:"#a2b8d8",fontSize:13,marginBottom:16,fontFamily:"sans-serif" }}>Changes appear on both the Home hero and the About page.</p>
                    <Errors errors={errors}/>
                    <Field label="Shop Name / Hero Title *" value={heroForm.title}            onChange={v=>HF('title',v)}            placeholder="e.g. Grade A Book Shop"/>
                    <Field label="Tagline / Description *"  value={heroForm.description}      onChange={v=>HF('description',v)}      placeholder="Short tagline shown on hero" textarea/>
                    <Field label="Vision"                   value={heroForm.vision}           onChange={v=>HF('vision',v)}           placeholder="Our vision…" textarea/>
                    <Field label="Mission"                  value={heroForm.mission}          onChange={v=>HF('mission',v)}          placeholder="Our mission…" textarea/>
                    <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                        <Field label="Phone"  value={heroForm.phone}            onChange={v=>HF('phone',v)}            placeholder="012 345 678"/>
                        <Field label="Email"  value={heroForm.email}            onChange={v=>HF('email',v)}            placeholder="info@shop.com" type="email"/>
                    </div>
                    <Field label="Address"           value={heroForm.address}          onChange={v=>HF('address',v)}          placeholder="Street, City"/>
                    <Field label="Established Year"  value={heroForm.established_year} onChange={v=>HF('established_year',v)} placeholder="e.g. 2020" type="number"/>
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end",marginTop:4 }}>
                        <CancelBtn onClick={()=>setModal(null)}/>
                        <SaveBtn onClick={saveHero} saving={saving} label="Save"/>
                    </div>
                </Modal>
            )}

            {/* Book Add / Edit */}
            {(modal==='book-add'||modal==='book-edit') && (
                <Modal title={modal==='book-add'?"+ Add New Book":"✏ Edit Book"} onClose={()=>setModal(null)}>
                    <Errors errors={errors}/>
                    {/* Cover upload — large portrait preview */}
                    <div style={{ marginBottom:16 }}>
                        <label style={{ display:"block",fontSize:12,fontWeight:700,color:"#718096",marginBottom:8,textTransform:"uppercase",letterSpacing:".4px" }}>Cover Image</label>
                        <div style={{ display:"flex",gap:16,alignItems:"flex-start" }}>
                            {/* Portrait preview */}
                            <div
                                onClick={()=>fileRef.current.click()}
                                style={{ width:110,height:155,background:"#f0f4f8",borderRadius:6,overflow:"hidden",flexShrink:0,cursor:"pointer",border:"2px dashed #cbd5e0",display:"flex",alignItems:"center",justifyContent:"center",position:"relative",transition:"border-color .2s" }}
                                onMouseEnter={e=>e.currentTarget.style.borderColor="#F07A1A"}
                                onMouseLeave={e=>e.currentTarget.style.borderColor="#cbd5e0"}
                            >
                                {coverPrev
                                    ? <img src={coverPrev} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }}/>
                                    : <div style={{ textAlign:"center",color:"#a0aec0",fontSize:12,padding:8 }}>
                                        <div style={{ fontSize:28,marginBottom:4 }}>📚</div>
                                        <div style={{ fontWeight:600 }}>Click to upload</div>
                                        <div style={{ fontSize:10,marginTop:2 }}>JPG, PNG</div>
                                      </div>
                                }
                                {coverPrev && (
                                    <div style={{ position:"absolute",inset:0,background:"rgba(0,0,0,.35)",opacity:0,transition:"opacity .2s",display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:12,fontWeight:700 }}
                                        onMouseEnter={e=>e.currentTarget.style.opacity=1}
                                        onMouseLeave={e=>e.currentTarget.style.opacity=0}
                                    >✏ Change</div>
                                )}
                            </div>
                            <div style={{ flex:1,paddingTop:4 }}>
                                <button onClick={()=>fileRef.current.click()} style={{ display:"block",width:"100%",padding:"8px 0",background:"#F07A1A",color:"white",border:"none",borderRadius:7,fontSize:13,fontWeight:700,cursor:"pointer",marginBottom:8 }}>
                                    📁 {coverPrev?"Change Cover":"Upload Cover"}
                                </button>
                                {coverFile && <div style={{ fontSize:11,color:"#48bb78",fontWeight:600 }}>✓ {coverFile.name}</div>}
                                {!coverPrev && <div style={{ fontSize:11,color:"#a0aec0",marginTop:4,lineHeight:1.5 }}>Recommended: portrait image (3:4 ratio). Max 2MB.</div>}
                                {coverPrev && (
                                    <button onClick={()=>{setCoverFile(null);coverFileRef.current=null;setCoverPrev(null);}} style={{ marginTop:6,background:"none",border:"none",color:"#e53e3e",fontSize:12,cursor:"pointer",fontWeight:600,padding:0 }}>✕ Remove</button>
                                )}
                            </div>
                        </div>
                        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/jpg" onChange={e=>{const f=e.target.files[0];if(!f)return;setCoverFile(f);coverFileRef.current=f;const r=new FileReader();r.onload=ev=>setCoverPrev(ev.target.result);r.readAsDataURL(f);}} style={{ display:"none" }}/>
                    </div>
                    <Field label="Title *"     value={bookForm.title}       onChange={v=>BF('title',v)}       placeholder="Book title"/>
                    <Field label="Author"      value={bookForm.author}      onChange={v=>BF('author',v)}      placeholder="Author name"/>
                    <Field label="Description" value={bookForm.description} onChange={v=>BF('description',v)} placeholder="Short description" textarea/>
                    <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                        <Field label="Price ($)" value={bookForm.price} onChange={v=>BF('price',v)} type="number" placeholder="0.00"/>
                        <Field label="Stock"     value={bookForm.stock} onChange={v=>BF('stock',v)} type="number" placeholder="0"/>
                    </div>
                    <div style={{ marginBottom:14 }}>
                        <label style={{ display:"block",fontSize:12,fontWeight:700,color:"#718096",marginBottom:5,textTransform:"uppercase",letterSpacing:".4px" }}>Category</label>
                        <select value={bookForm.category_id} onChange={e=>BF('category_id',e.target.value)} style={{ width:"100%",padding:"9px 12px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13 }}>
                            <option value="">Select category</option>
                            {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div style={{ marginBottom:14 }}>
                        <label style={{ display:"block",fontSize:12,fontWeight:700,color:"#718096",marginBottom:5,textTransform:"uppercase",letterSpacing:".4px" }}>Status</label>
                        <select value={bookForm.status} onChange={e=>BF('status',e.target.value)} style={{ width:"100%",padding:"9px 12px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13 }}>
                            <option value="active">Active</option>
                            <option value="out of stock">Out of Stock</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end" }}>
                        <CancelBtn onClick={()=>setModal(null)}/>
                        <SaveBtn onClick={()=>saveBook(modal==='book-add'?'/admin/books':`/admin/books/${selected.id}`)} saving={saving} label={modal==='book-add'?"Add Book":"Save Changes"}/>
                    </div>
                </Modal>
            )}

            {/* Book Delete */}
            {modal==='book-delete' && selected && (
                <Modal title="Delete Book" onClose={()=>setModal(null)}>
                    <p style={{ color:"#718096",fontSize:14,fontFamily:"sans-serif",marginBottom:20 }}>Soft-delete "<strong style={{ color:"#1C2233" }}>{selected.title}</strong>"? You can restore it later from Settings.</p>
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end" }}><CancelBtn onClick={()=>setModal(null)}/><button onClick={doDelete} style={{ padding:"9px 20px",background:"#e53e3e",color:"white",border:"none",borderRadius:8,fontWeight:700,fontSize:13,cursor:"pointer" }}>Delete</button></div>
                </Modal>
            )}

            {/* Restock */}
            {modal==='book-restock' && selected && (
                <Modal title={`Restock — ${selected.title}`} onClose={()=>setModal(null)}>
                    <p style={{ color:"#718096",fontSize:13,fontFamily:"sans-serif",marginBottom:12 }}>Current stock: <strong style={{ color:"#1C2233" }}>{selected.stock}</strong></p>
                    <Field label="Add Quantity" value={restockQty} onChange={setRestockQty} type="number" placeholder="0"/>
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end" }}><CancelBtn onClick={()=>setModal(null)}/><SaveBtn onClick={doRestock} saving={saving} label="Restock" color="#1ABFAA"/></div>
                </Modal>
            )}
        </div>
    );
}

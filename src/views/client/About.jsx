import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../../axios/axios-client';
import { useStateContext } from '../../contexts/ContextProvider';

const BRAND = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";

function Modal({ title, onClose, children }) {
    return (
        <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,.55)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:3000,padding:20 }}>
            <div style={{ background:"white",borderRadius:16,padding:28,width:"100%",maxWidth:560,maxHeight:"92vh",overflowY:"auto",boxShadow:"0 24px 80px rgba(0,0,0,.35)" }}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
                    <h2 style={{ margin:0,fontSize:17,fontWeight:800,color:"#1C2233" }}>{title}</h2>
                    <button onClick={onClose} style={{ background:"none",border:"none",fontSize:22,cursor:"pointer",color:"#a0aec0" }}>✕</button>
                </div>
                {children}
            </div>
        </div>
    );
}

function Field({ label, value, onChange, type="text", placeholder, textarea }) {
    const base = { width:"100%",padding:"9px 12px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13,boxSizing:"border-box" };
    return (
        <div style={{ marginBottom:13 }}>
            <label style={{ display:"block",fontSize:12,fontWeight:700,color:"#718096",marginBottom:4,textTransform:"uppercase",letterSpacing:".4px" }}>{label}</label>
            {textarea?<textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={3} style={{ ...base,resize:"vertical",fontFamily:"inherit" }}/>:<input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={base}/>}
        </div>
    );
}

function EditBadge({ onClick, label="Edit", top=12, right=12 }) {
    return (
        <button onClick={onClick} style={{ position:"absolute",top,right,background:"rgba(240,122,26,.9)",color:"white",border:"none",borderRadius:6,padding:"5px 12px",fontSize:11,fontWeight:700,cursor:"pointer",zIndex:10 }}>
            ✏ {label}
        </button>
    );
}

function InfoRow({ icon, label, value, href }) {
    return (
        <div style={{ display:"flex",gap:12,marginBottom:16 }}>
            <span style={{ fontSize:22,flexShrink:0 }}>{icon}</span>
            <div>
                <div style={{ fontSize:11,color:"#a0aec0",fontFamily:"sans-serif",fontWeight:700,letterSpacing:".5px",marginBottom:2 }}>{label}</div>
                {href?<a href={href} style={{ fontSize:14,color:"#F5C518",textDecoration:"none" }}>{value}</a>:<div style={{ fontSize:14,color:"#e2e8f0" }}>{value}</div>}
            </div>
        </div>
    );
}

export default function About() {
    const { user } = useStateContext();
    const isAdmin  = user?.role === 'admin';

    const [about,   setAbout]   = useState(null);
    const [loading, setLoading] = useState(true);
    const [modal,   setModal]   = useState(null); // 'edit-main' | 'edit-vision' | 'edit-contact'
    const [form,    setForm]    = useState({ title:"",description:"",vision:"",mission:"",address:"",phone:"",email:"",established_year:"",is_active:true });
    const [saving,  setSaving]  = useState(false);
    const [errors,  setErrors]  = useState(null);
    const [toast,   setToast]   = useState(null);

    const showToast = (msg,type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),3000); };

    const load = () => {
        setLoading(true);
        axiosClient.get('/about')
            .then(res => {
                const a = res.data?.data || res.data;
                if (a && a.title) {
                    setAbout(a);
                    setForm({ title:a.title||"",description:a.description||"",vision:a.vision||"",mission:a.mission||"",address:a.address||"",phone:a.phone||"",email:a.email||"",established_year:a.established_year||"",is_active:a.is_active??true });
                }
            })
            .catch(()=>setAbout(null))
            .finally(()=>setLoading(false));
    };
    useEffect(load,[]);

    const save = () => {
        setSaving(true); setErrors(null);
        const req = about ? axiosClient.put(`/admin/about/${about.id}`,form) : axiosClient.post('/admin/about',{...form,is_active:true});
        req.then(()=>{setModal(null);load();showToast("About updated!");}).catch(e=>setErrors(e.response?.data?.errors||{e:["Failed"]})).finally(()=>setSaving(false));
    };

    const F = (k,v) => setForm(f=>({...f,[k]:v}));

    if (loading) return <div style={{ textAlign:"center",padding:80,color:"#a0aec0",fontFamily:"sans-serif" }}>📖 Loading…</div>;

    return (
        <div style={{ fontFamily:"Georgia,serif" }}>
            {/* Toast */}
            {toast && <div style={{ position:"fixed",top:20,right:20,background:toast.type==='error'?"#c53030":"#276749",color:"white",padding:"11px 18px",borderRadius:8,fontSize:13,fontWeight:600,boxShadow:"0 4px 16px rgba(0,0,0,.2)",zIndex:9999 }}>{toast.msg}</div>}

            {/* ══ HERO ══ */}
            <div style={{ background:"#1C2233",padding:"56px 24px 48px",position:"relative" }}>
                <div style={{ position:"absolute",bottom:0,left:0,right:0,height:4,background:BRAND }}/>
                {isAdmin && <EditBadge onClick={()=>setModal('edit-main')} label="Edit Title & Description"/>}
                <div style={{ maxWidth:800,margin:"0 auto",textAlign:"center" }}>
                    <div style={{ fontSize:48,marginBottom:14 }}>📖</div>
                    <h1 style={{ fontSize:34,fontWeight:900,color:"white",margin:"0 0 12px" }}>
                        {about?.title || "About Our Shop"}
                    </h1>
                    {about?.established_year && (
                        <span style={{ fontSize:13,background:"rgba(245,197,24,.15)",color:"#F5C518",padding:"4px 16px",borderRadius:20,fontFamily:"sans-serif",fontWeight:700 }}>Est. {about.established_year}</span>
                    )}
                </div>
            </div>

            <div style={{ maxWidth:900,margin:"0 auto",padding:"48px 24px" }}>

                {/* ══ DESCRIPTION ══ */}
                <div style={{ background:"white",borderRadius:16,padding:"32px 36px",boxShadow:"0 2px 16px rgba(0,0,0,.07)",marginBottom:24,position:"relative" }}>
                    {isAdmin && <EditBadge onClick={()=>setModal('edit-main')} label="Edit"/>}
                    {about?.description
                        ? <p style={{ fontSize:16,color:"#4a5568",lineHeight:1.9,margin:0 }}>{about.description}</p>
                        : <p style={{ fontSize:15,color:"#a0aec0",margin:0,fontStyle:"italic" }}>No description set yet. {isAdmin&&"Click Edit to add one."}</p>
                    }
                </div>

                {/* ══ VISION & MISSION ══ */}
                <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:20,marginBottom:24,position:"relative" }}>
                    {isAdmin && (
                        <button onClick={()=>setModal('edit-vision')} style={{ position:"absolute",top:-12,right:0,background:"rgba(240,122,26,.9)",color:"white",border:"none",borderRadius:6,padding:"5px 12px",fontSize:11,fontWeight:700,cursor:"pointer",zIndex:10 }}>
                            ✏ Edit Vision & Mission
                        </button>
                    )}
                    <div style={{ background:"white",borderRadius:16,padding:28,boxShadow:"0 2px 16px rgba(0,0,0,.07)",borderTop:"4px solid #F5C518" }}>
                        <div style={{ fontSize:28,marginBottom:10 }}>🔭</div>
                        <h3 style={{ fontSize:17,fontWeight:800,color:"#1C2233",margin:"0 0 10px" }}>Our Vision</h3>
                        <p style={{ fontSize:14,color:"#4a5568",lineHeight:1.8,margin:0 }}>{about?.vision || <em style={{ color:"#a0aec0" }}>Not set yet</em>}</p>
                    </div>
                    <div style={{ background:"white",borderRadius:16,padding:28,boxShadow:"0 2px 16px rgba(0,0,0,.07)",borderTop:"4px solid #1ABFAA" }}>
                        <div style={{ fontSize:28,marginBottom:10 }}>🎯</div>
                        <h3 style={{ fontSize:17,fontWeight:800,color:"#1C2233",margin:"0 0 10px" }}>Our Mission</h3>
                        <p style={{ fontSize:14,color:"#4a5568",lineHeight:1.8,margin:0 }}>{about?.mission || <em style={{ color:"#a0aec0" }}>Not set yet</em>}</p>
                    </div>
                </div>

                {/* ══ CONTACT INFO ══ */}
                <div style={{ background:"#1C2233",borderRadius:16,padding:"28px 36px",marginBottom:28,position:"relative" }}>
                    {isAdmin && <EditBadge onClick={()=>setModal('edit-contact')} label="Edit Contact Info"/>}
                    <h3 style={{ fontSize:17,fontWeight:800,color:"white",margin:"0 0 20px" }}>Find Us</h3>
                    {(about?.address||about?.phone||about?.email) ? (
                        <div style={{ display:"flex",flexWrap:"wrap",gap:0 }}>
                            {about.address && <InfoRow icon="📍" label="Address" value={about.address}/>}
                            {about.phone   && <InfoRow icon="📞" label="Phone"   value={about.phone}/>}
                            {about.email   && <InfoRow icon="✉️" label="Email"   value={about.email} href={`mailto:${about.email}`}/>}
                        </div>
                    ) : (
                        <p style={{ color:"#a0aec0",fontSize:14,fontStyle:"italic",margin:0 }}>No contact info set. {isAdmin&&"Click Edit Contact Info to add."}</p>
                    )}
                </div>

                {/* CTA */}
                <div style={{ textAlign:"center",fontFamily:"sans-serif" }}>
                    <Link to="/shop/contact" style={{ padding:"12px 28px",background:"#F07A1A",color:"white",borderRadius:8,textDecoration:"none",fontWeight:700,fontSize:14,marginRight:12 }}>Contact Us</Link>
                    <Link to="/shop/books"   style={{ padding:"12px 28px",background:"#1C2233",color:"white",borderRadius:8,textDecoration:"none",fontWeight:700,fontSize:14 }}>Browse Books</Link>
                </div>
            </div>

            {/* ══ MODALS ══ */}

            {modal==='edit-main' && (
                <Modal title="✏ Edit Title & Description" onClose={()=>setModal(null)}>
                    {errors && <div style={{ background:"#fff5f5",border:"1px solid #fc8181",borderRadius:8,padding:"10px 14px",marginBottom:14,fontSize:13,color:"#c53030" }}>{Object.values(errors).map((e,i)=><div key={i}>{Array.isArray(e)?e[0]:e}</div>)}</div>}
                    <Field label="Shop Name / Title *"  value={form.title}       onChange={v=>F('title',v)}       placeholder="Grade A Book Shop"/>
                    <Field label="Description *"        value={form.description} onChange={v=>F('description',v)} placeholder="Tell your story…" textarea/>
                    <Field label="Established Year"     value={form.established_year} onChange={v=>F('established_year',v)} type="number" placeholder="e.g. 2020"/>
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end" }}>
                        <button onClick={()=>setModal(null)} style={{ padding:"8px 18px",background:"#e2e8f0",border:"none",borderRadius:8,fontWeight:600,fontSize:13,cursor:"pointer" }}>Cancel</button>
                        <button onClick={save} disabled={saving} style={{ padding:"8px 20px",background:saving?"#cbd5e0":"#F07A1A",color:"white",border:"none",borderRadius:8,fontWeight:700,fontSize:13,cursor:saving?"not-allowed":"pointer" }}>{saving?"Saving…":"Save"}</button>
                    </div>
                </Modal>
            )}

            {modal==='edit-vision' && (
                <Modal title="✏ Edit Vision & Mission" onClose={()=>setModal(null)}>
                    {errors && <div style={{ background:"#fff5f5",border:"1px solid #fc8181",borderRadius:8,padding:"10px 14px",marginBottom:14,fontSize:13,color:"#c53030" }}>{Object.values(errors).map((e,i)=><div key={i}>{Array.isArray(e)?e[0]:e}</div>)}</div>}
                    <Field label="Vision"  value={form.vision}  onChange={v=>F('vision',v)}  placeholder="Where we see the shop going…" textarea/>
                    <Field label="Mission" value={form.mission} onChange={v=>F('mission',v)} placeholder="What we stand for…" textarea/>
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end" }}>
                        <button onClick={()=>setModal(null)} style={{ padding:"8px 18px",background:"#e2e8f0",border:"none",borderRadius:8,fontWeight:600,fontSize:13,cursor:"pointer" }}>Cancel</button>
                        <button onClick={save} disabled={saving} style={{ padding:"8px 20px",background:saving?"#cbd5e0":"#F07A1A",color:"white",border:"none",borderRadius:8,fontWeight:700,fontSize:13,cursor:saving?"not-allowed":"pointer" }}>{saving?"Saving…":"Save"}</button>
                    </div>
                </Modal>
            )}

            {modal==='edit-contact' && (
                <Modal title="✏ Edit Contact Info" onClose={()=>setModal(null)}>
                    {errors && <div style={{ background:"#fff5f5",border:"1px solid #fc8181",borderRadius:8,padding:"10px 14px",marginBottom:14,fontSize:13,color:"#c53030" }}>{Object.values(errors).map((e,i)=><div key={i}>{Array.isArray(e)?e[0]:e}</div>)}</div>}
                    <Field label="Phone"   value={form.phone}   onChange={v=>F('phone',v)}   placeholder="012 345 678"/>
                    <Field label="Email"   value={form.email}   onChange={v=>F('email',v)}   placeholder="info@shop.com" type="email"/>
                    <Field label="Address" value={form.address} onChange={v=>F('address',v)} placeholder="Street, City" textarea/>
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end" }}>
                        <button onClick={()=>setModal(null)} style={{ padding:"8px 18px",background:"#e2e8f0",border:"none",borderRadius:8,fontWeight:600,fontSize:13,cursor:"pointer" }}>Cancel</button>
                        <button onClick={save} disabled={saving} style={{ padding:"8px 20px",background:saving?"#cbd5e0":"#F07A1A",color:"white",border:"none",borderRadius:8,fontWeight:700,fontSize:13,cursor:saving?"not-allowed":"pointer" }}>{saving?"Saving…":"Save"}</button>
                    </div>
                </Modal>
            )}
        </div>
    );
}

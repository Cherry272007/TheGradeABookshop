import { useEffect, useState } from 'react';
import axiosClient from '../../axios/axios-client';
import { useStateContext } from '../../contexts/ContextProvider';

const BRAND = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";
const toList = r => {
    const d = r.data;
    return Array.isArray(d) ? d
        : Array.isArray(d?.data) ? d.data
        : Array.isArray(d?.data?.data) ? d.data.data
        : [];
};

/* ══ MODAL ══ */
function Modal({ title, onClose, children, wide }) {
    return (
        <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,.55)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:3000,padding:20 }}>
            <div style={{ background:"white",borderRadius:16,padding:28,width:"100%",maxWidth:wide?700:500,maxHeight:"92vh",overflowY:"auto",boxShadow:"0 24px 80px rgba(0,0,0,.35)" }}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
                    <h2 style={{ margin:0,fontSize:17,fontWeight:800,color:"#1C2233" }}>{title}</h2>
                    <button onClick={onClose} style={{ background:"none",border:"none",fontSize:22,cursor:"pointer",color:"#a0aec0" }}>✕</button>
                </div>
                {children}
            </div>
        </div>
    );
}

/* ══ FIELD ══ */
function Field({ label, value, onChange, type="text", placeholder, textarea, required, readOnly }) {
    const base = { width:"100%",padding:"10px 14px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:14,boxSizing:"border-box",background:readOnly?"#f7fafc":"white",fontFamily:"inherit" };
    return (
        <div style={{ marginBottom:16 }}>
            <label style={{ display:"block",fontSize:12,fontWeight:700,color:"#718096",marginBottom:5,textTransform:"uppercase",letterSpacing:".4px" }}>
                {label}{required && <span style={{ color:"#fc8181" }}> *</span>}
            </label>
            {textarea
                ? <textarea value={value} onChange={e => onChange && onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly} rows={4} style={{ ...base, resize:"vertical" }}/>
                : <input type={type} value={value} onChange={e => onChange && onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly} style={base}/>
            }
        </div>
    );
}

const STATUS_COLORS = {
    pending:  ["#faf5ff","#5B4FCF"],
    read:     ["#ebf8ff","#3D6FD4"],
    replied:  ["#f0fff4","#276749"],
};

/* ══ PUBLIC CONTACT FORM ══ */
function PublicForm({ user, about }) {
    const [form,    setForm]    = useState({ name:user?.name||"", email:user?.email||"", phone:"", subject:"", message:"" });
    const [errors,  setErrors]  = useState(null);
    const [success, setSuccess] = useState(false);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (user?.name)  setForm(f => ({ ...f, name:user.name }));
        if (user?.email) setForm(f => ({ ...f, email:user.email }));
    }, [user?.id]);

    const submit = () => {
        setErrors(null);
        if (!form.name || !form.email || !form.subject || !form.message) {
            setErrors({ g:["Please fill in all required fields."] });
            return;
        }
        setSending(true);
        axiosClient.post('/contact', form)
            .then(() => {
                setSuccess(true);
                setForm({ name:user?.name||"", email:user?.email||"", phone:"", subject:"", message:"" });
            })
            .catch(e => setErrors(e.response?.data?.errors || { g:[e.response?.data?.message || "Failed. Please try again."] }))
            .finally(() => setSending(false));
    };
    const F = (k, v) => setForm(f => ({ ...f, [k]:v }));

    return (
        <div style={{ background:"white",borderRadius:16,padding:"32px 36px",boxShadow:"0 2px 16px rgba(0,0,0,.07)" }}>
            <h2 style={{ fontSize:20,fontWeight:800,color:"#1C2233",margin:"0 0 22px",fontFamily:"Georgia,serif" }}>Send a Message</h2>
            {success && (
                <div style={{ background:"#f0fff4",border:"1px solid #9ae6b4",borderRadius:10,padding:"16px 20px",marginBottom:22 }}>
                    <div style={{ fontSize:22,marginBottom:4 }}>✅</div>
                    <div style={{ fontWeight:700,color:"#276749",fontSize:15 }}>Message sent!</div>
                    <div style={{ color:"#48bb78",fontSize:13,marginTop:2 }}>We'll get back to you as soon as possible.</div>
                </div>
            )}
            {errors && (
                <div style={{ background:"#fff5f5",border:"1px solid #fc8181",borderRadius:10,padding:"12px 16px",marginBottom:18,fontSize:13,color:"#c53030" }}>
                    {Object.values(errors).map((e,i) => <div key={i}>⚠ {Array.isArray(e) ? e[0] : e}</div>)}
                </div>
            )}
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
                <Field label="Full Name" value={form.name}  onChange={v => F('name',v)}  placeholder="Your name"       required/>
                <Field label="Email"     value={form.email} onChange={v => F('email',v)} placeholder="your@email.com"  required type="email"/>
            </div>
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
                <Field label="Phone"   value={form.phone}   onChange={v => F('phone',v)}   placeholder="012 345 678"/>
                <Field label="Subject" value={form.subject} onChange={v => F('subject',v)} placeholder="What is this about?" required/>
            </div>
            <Field label="Message" value={form.message} onChange={v => F('message',v)} placeholder="Write your message here…" textarea required/>
            <button
                onClick={submit}
                disabled={sending}
                style={{ width:"100%",padding:13,background:sending?"#cbd5e0":"#F07A1A",color:"white",border:"none",borderRadius:8,fontWeight:700,fontSize:15,cursor:sending?"not-allowed":"pointer" }}
            >
                {sending ? "Sending…" : "Send Message ✉️"}
            </button>
        </div>
    );
}

/* ══ USER INBOX (logged-in non-admin) ══ */
function UserInbox({ user }) {
    const [messages, setMessages] = useState([]);
    const [loading,  setLoading]  = useState(true);
    const [viewing,  setViewing]  = useState(null);

    useEffect(() => {
        axiosClient.get('/me/contacts')
            .then(res => setMessages(toList(res)))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div style={{ textAlign:"center",padding:60,color:"#a0aec0",fontFamily:"sans-serif" }}>Loading…</div>;

    return (
        <div>
            <h2 style={{ fontSize:18,fontWeight:800,color:"#1C2233",margin:"0 0 20px",fontFamily:"Georgia,serif" }}>My Messages</h2>

            {messages.length === 0 ? (
                <div style={{ textAlign:"center",padding:60,color:"#a0aec0",background:"white",borderRadius:12,boxShadow:"0 1px 8px rgba(0,0,0,.06)",fontFamily:"sans-serif" }}>
                    <div style={{ fontSize:36,marginBottom:12 }}>📭</div>
                    <div style={{ fontWeight:600,fontSize:15 }}>No messages yet</div>
                    <div style={{ fontSize:13,marginTop:4 }}>Messages you send will appear here.</div>
                </div>
            ) : (
                <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
                    {messages.map(c => {
                        const [bg, text] = STATUS_COLORS[c.status] || STATUS_COLORS.pending;
                        const borderColor = c.status === 'replied' ? "#1ABFAA" : c.status === 'read' ? "#3D6FD4" : "#e2e8f0";
                        return (
                            <div
                                key={c.id}
                                onClick={() => setViewing(c)}
                                style={{ background:"white",borderRadius:12,padding:"18px 22px",boxShadow:"0 1px 8px rgba(0,0,0,.06)",cursor:"pointer",borderLeft:`4px solid ${borderColor}`,transition:"box-shadow .15s" }}
                                onMouseEnter={e => e.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,.1)"}
                                onMouseLeave={e => e.currentTarget.style.boxShadow="0 1px 8px rgba(0,0,0,.06)"}
                            >
                                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12 }}>
                                    <div style={{ flex:1 }}>
                                        <div style={{ fontWeight:700,color:"#1C2233",fontSize:15,marginBottom:4,fontFamily:"Georgia,serif" }}>{c.subject}</div>
                                        <div style={{ fontSize:13,color:"#718096",fontFamily:"sans-serif",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:400 }}>{c.message}</div>
                                        {c.status === 'replied' && (
                                            <div style={{ marginTop:8,fontSize:12,color:"#1ABFAA",fontWeight:700,fontFamily:"sans-serif" }}>
                                                ✅ Reply received — click to read
                                            </div>
                                        )}
                                        {c.status === 'read' && (
                                            <div style={{ marginTop:8,fontSize:12,color:"#3D6FD4",fontWeight:600,fontFamily:"sans-serif" }}>
                                                👁 Seen by support
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ display:"flex",flexDirection:"column",alignItems:"flex-end",gap:8,flexShrink:0 }}>
                                        <span style={{ fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:10,background:bg,color:text,textTransform:"capitalize",fontFamily:"sans-serif" }}>{c.status}</span>
                                        <span style={{ fontSize:11,color:"#a0aec0",fontFamily:"sans-serif" }}>{c.created_at ? new Date(c.created_at).toLocaleDateString() : "—"}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* View message modal (user side) */}
            {viewing && (
                <Modal title={viewing.subject} onClose={() => setViewing(null)} wide>
                    {/* Meta info */}
                    <div style={{ background:"#f7fafc",borderRadius:10,padding:"12px 16px",marginBottom:18,fontFamily:"sans-serif",fontSize:13 }}>
                        <div style={{ display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8 }}>
                            <div><span style={{ color:"#a0aec0",fontWeight:700 }}>SUBJECT: </span><strong style={{ color:"#1C2233" }}>{viewing.subject}</strong></div>
                            <div><span style={{ color:"#a0aec0",fontWeight:700 }}>SENT: </span>{viewing.created_at ? new Date(viewing.created_at).toLocaleString() : "—"}</div>
                        </div>
                    </div>

                    {/* Original message */}
                    <div style={{ marginBottom:22 }}>
                        <div style={{ fontSize:11,fontWeight:700,color:"#a0aec0",textTransform:"uppercase",letterSpacing:".5px",marginBottom:8,fontFamily:"sans-serif" }}>Your Message</div>
                        <div style={{ fontSize:14,color:"#4a5568",lineHeight:1.75,background:"#f7fafc",padding:16,borderRadius:8,whiteSpace:"pre-wrap",fontFamily:"sans-serif" }}>{viewing.message}</div>
                    </div>

                    {/* Admin reply — shown if exists */}
                    {viewing.reply_message ? (
                        <div style={{ marginBottom:22 }}>
                            <div style={{ fontSize:11,fontWeight:700,color:"#276749",textTransform:"uppercase",letterSpacing:".5px",marginBottom:8,fontFamily:"sans-serif" }}>
                                ✅ Reply from Us
                            </div>
                            <div style={{ fontSize:14,color:"#276749",lineHeight:1.75,background:"#f0fff4",border:"1px solid #c6f6d5",padding:16,borderRadius:8,whiteSpace:"pre-wrap",fontFamily:"sans-serif" }}>
                                {viewing.reply_message}
                            </div>
                            {viewing.replied_at && (
                                <div style={{ fontSize:11,color:"#a0aec0",marginTop:6,fontFamily:"sans-serif" }}>
                                    Replied on {new Date(viewing.replied_at).toLocaleString()}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div style={{ marginBottom:22,padding:"14px 16px",background:"#fffbeb",border:"1px solid #fbd38d",borderRadius:8,fontSize:13,color:"#92400e",fontFamily:"sans-serif" }}>
                            🕐 We haven't replied yet — we'll get back to you soon.
                        </div>
                    )}

                    <div style={{ display:"flex",justifyContent:"flex-end" }}>
                        <button onClick={() => setViewing(null)} style={{ padding:"8px 20px",background:"#e2e8f0",color:"#4a5568",border:"none",borderRadius:8,fontWeight:600,fontSize:13,cursor:"pointer" }}>Close</button>
                    </div>
                </Modal>
            )}
        </div>
    );
}

/* ══ ADMIN INBOX ══ */
function AdminInbox() {
    const [contacts,   setContacts]   = useState([]);
    const [stats,      setStats]      = useState({ total:0, pending:0, read:0, replied:0 });
    const [loading,    setLoading]    = useState(true);
    const [filter,     setFilter]     = useState('');
    const [viewing,    setViewing]    = useState(null);
    const [toast,      setToast]      = useState(null);
    const [replyText,  setReplyText]  = useState('');
    const [replying,   setReplying]   = useState(false);

    const showToast = (msg, type='success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

    const load = () => {
        setLoading(true);
        Promise.all([
            axiosClient.get('/admin/contacts'),
            axiosClient.get('/admin/contacts/stats').catch(() => ({ data:{ data:{ total:0, pending:0, read:0, replied:0 } } })),
        ])
        .then(([cRes, sRes]) => {
            setContacts(toList(cRes));
            setStats(sRes.data?.data || sRes.data || {});
        })
        .finally(() => setLoading(false));
    };
    useEffect(load, []);

    const viewMsg  = (c) => {
        axiosClient.get(`/admin/contacts/${c.id}`)
            .then(res => {
                const msg = res.data?.data || res.data;
                setViewing(msg);
                setReplyText(msg.reply_message || '');
                load();
            })
            .catch(() => {
                setViewing(c);
                setReplyText(c.reply_message || '');
            });
    };

    const sendReply = () => {
        if (!replyText.trim()) {
            showToast("Reply message cannot be empty.", "error");
            return;
        }
        setReplying(true);
        axiosClient.post(`/admin/contacts/${viewing.id}/reply`, { reply_message: replyText })
            .then(() => {
                showToast("Reply sent successfully!");
                setViewing(null);
                setReplyText('');
                load();
            })
            .catch(() => showToast("Failed to send reply.", "error"))
            .finally(() => setReplying(false));
    };

    const doDelete = (id) => {
        axiosClient.delete(`/admin/contacts/${id}`)
            .then(() => { showToast("Deleted"); load(); setViewing(null); })
            .catch(() => showToast("Failed", "error"));
    };

    const filtered = filter ? contacts.filter(c => c.status === filter) : contacts;

    return (
        <div>
            {/* Toast */}
            {toast && (
                <div style={{ position:"fixed",top:20,right:20,background:toast.type==='error'?"#c53030":"#276749",color:"white",padding:"11px 18px",borderRadius:8,fontSize:13,fontWeight:600,boxShadow:"0 4px 16px rgba(0,0,0,.2)",zIndex:9999 }}>
                    {toast.msg}
                </div>
            )}

            {/* Stats */}
            <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:20 }}>
                {[["📬","Total",stats.total||0,"#3D6FD4"],["🕐","Pending",stats.pending||0,"#5B4FCF"],["👁","Read",stats.read||0,"#F07A1A"],["✅","Replied",stats.replied||0,"#1ABFAA"]].map(([icon,label,val,color]) => (
                    <div key={label} style={{ background:"white",borderRadius:10,padding:"14px 16px",boxShadow:"0 1px 6px rgba(0,0,0,.06)",borderLeft:`3px solid ${color}`,fontFamily:"sans-serif" }}>
                        <div style={{ fontSize:18,marginBottom:4 }}>{icon}</div>
                        <div style={{ fontSize:22,fontWeight:800,color:"#1C2233" }}>{val}</div>
                        <div style={{ fontSize:11,color:"#718096" }}>{label}</div>
                    </div>
                ))}
            </div>

            {/* Filter tabs */}
            <div style={{ display:"flex",gap:6,marginBottom:14,flexWrap:"wrap" }}>
                {[["All",""],["Pending","pending"],["Read","read"],["Replied","replied"]].map(([label,val]) => (
                    <button key={val} onClick={() => setFilter(val)} style={{ padding:"6px 14px",borderRadius:20,border:"none",background:filter===val?"#1C2233":"#e2e8f0",color:filter===val?"white":"#4a5568",fontWeight:filter===val?700:400,cursor:"pointer",fontSize:12,fontFamily:"sans-serif" }}>{label}</button>
                ))}
            </div>

            {/* Table */}
            {loading ? (
                <div style={{ textAlign:"center",padding:40,color:"#a0aec0",fontFamily:"sans-serif" }}>Loading…</div>
            ) : (
                <div style={{ background:"white",borderRadius:12,overflow:"hidden",boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                    <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13,fontFamily:"sans-serif" }}>
                        <thead>
                            <tr style={{ background:"#f7fafc",borderBottom:"2px solid #e2e8f0" }}>
                                {["Name","Subject","Status","Date","Actions"].map(h => (
                                    <th key={h} style={{ textAlign:"left",padding:"10px 14px",color:"#718096",fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:".5px" }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 && (
                                <tr><td colSpan={5} style={{ textAlign:"center",padding:40,color:"#a0aec0" }}>No messages</td></tr>
                            )}
                            {filtered.map(c => {
                                const [bg, text] = STATUS_COLORS[c.status] || STATUS_COLORS.pending;
                                return (
                                    <tr key={c.id} style={{ borderBottom:"1px solid #f7fafc",cursor:"pointer" }} onClick={() => viewMsg(c)}>
                                        <td style={{ padding:"10px 14px",fontWeight:c.status==='pending'?700:400,color:"#1C2233" }}>{c.name}</td>
                                        <td style={{ padding:"10px 14px",color:"#4a5568",maxWidth:200,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{c.subject}</td>
                                        <td style={{ padding:"10px 14px" }}>
                                            <span style={{ fontSize:11,fontWeight:700,padding:"2px 8px",borderRadius:10,background:bg,color:text,textTransform:"capitalize" }}>{c.status}</span>
                                        </td>
                                        <td style={{ padding:"10px 14px",color:"#a0aec0",fontSize:12 }}>{c.created_at ? new Date(c.created_at).toLocaleDateString() : "-"}</td>
                                        <td style={{ padding:"10px 14px" }}>
                                            <div style={{ display:"flex",gap:5 }} onClick={e => e.stopPropagation()}>
                                                <button onClick={() => viewMsg(c)} style={{ padding:"4px 10px",background:"#3D6FD4",color:"white",border:"none",borderRadius:5,fontSize:11,fontWeight:700,cursor:"pointer" }}>View</button>
                                                <button onClick={() => doDelete(c.id)} style={{ padding:"4px 10px",background:"#fc8181",color:"white",border:"none",borderRadius:5,fontSize:11,fontWeight:700,cursor:"pointer" }}>Del</button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* View + Reply modal (admin) */}
            {viewing && (
                <Modal title="📩 Message" onClose={() => { setViewing(null); setReplyText(''); }} wide>

                    {/* Sender meta */}
                    <div style={{ background:"#f7fafc",borderRadius:10,padding:"14px 18px",marginBottom:18,fontFamily:"sans-serif" }}>
                        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,fontSize:13 }}>
                            <div><span style={{ color:"#a0aec0",fontWeight:700 }}>FROM: </span><strong style={{ color:"#1C2233" }}>{viewing.name}</strong></div>
                            <div><span style={{ color:"#a0aec0",fontWeight:700 }}>EMAIL: </span><a href={`mailto:${viewing.email}`} style={{ color:"#3D6FD4" }}>{viewing.email}</a></div>
                            {viewing.phone && <div><span style={{ color:"#a0aec0",fontWeight:700 }}>PHONE: </span>{viewing.phone}</div>}
                            <div><span style={{ color:"#a0aec0",fontWeight:700 }}>DATE: </span>{viewing.created_at ? new Date(viewing.created_at).toLocaleString() : "-"}</div>
                        </div>
                    </div>

                    {/* Subject */}
                    <div style={{ marginBottom:14,fontFamily:"sans-serif" }}>
                        <div style={{ fontSize:11,fontWeight:700,color:"#a0aec0",textTransform:"uppercase",letterSpacing:".5px",marginBottom:5 }}>Subject</div>
                        <div style={{ fontSize:16,fontWeight:700,color:"#1C2233" }}>{viewing.subject}</div>
                    </div>

                    {/* User's message */}
                    <div style={{ marginBottom:22,fontFamily:"sans-serif" }}>
                        <div style={{ fontSize:11,fontWeight:700,color:"#a0aec0",textTransform:"uppercase",letterSpacing:".5px",marginBottom:8 }}>Message</div>
                        <div style={{ fontSize:14,color:"#4a5568",lineHeight:1.75,background:"#f7fafc",padding:16,borderRadius:8,whiteSpace:"pre-wrap" }}>{viewing.message}</div>
                    </div>

                    {/* ── Previous reply (if already replied) ── */}
                    {viewing.reply_message && (
                        <div style={{ marginBottom:22,fontFamily:"sans-serif" }}>
                            <div style={{ fontSize:11,fontWeight:700,color:"#276749",textTransform:"uppercase",letterSpacing:".5px",marginBottom:8 }}>✅ Previous Reply</div>
                            <div style={{ fontSize:14,color:"#276749",lineHeight:1.75,background:"#f0fff4",border:"1px solid #c6f6d5",padding:16,borderRadius:8,whiteSpace:"pre-wrap" }}>
                                {viewing.reply_message}
                            </div>
                            {viewing.replied_at && (
                                <div style={{ fontSize:11,color:"#a0aec0",marginTop:6 }}>
                                    Sent on {new Date(viewing.replied_at).toLocaleString()}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── Reply composer ── */}
                    <div style={{ marginBottom:22,fontFamily:"sans-serif" }}>
                        {/* Divider */}
                        <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:16 }}>
                            <div style={{ flex:1,height:1,background:"#e2e8f0" }}/>
                            <span style={{ fontSize:11,fontWeight:700,color:"#718096",textTransform:"uppercase",letterSpacing:".5px",whiteSpace:"nowrap" }}>
                                {viewing.reply_message ? "✏️ Edit & Resend Reply" : "✏️ Write a Reply"}
                            </span>
                            <div style={{ flex:1,height:1,background:"#e2e8f0" }}/>
                        </div>

                        {/* Reply-to badge */}
                        <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:10,padding:"8px 12px",background:"#ebf8ff",borderRadius:8,fontSize:12,color:"#2b6cb0",fontWeight:600 }}>
                            <span>↩️</span>
                            <span>Replying to <strong>{viewing.name}</strong> &lt;{viewing.email}&gt;</span>
                        </div>

                        {/* Textarea */}
                        <textarea
                            value={replyText}
                            onChange={e => setReplyText(e.target.value)}
                            placeholder={`Write your reply to ${viewing.name}…`}
                            rows={5}
                            style={{
                                width:"100%",padding:"12px 14px",
                                border:"1px solid #bee3f8",borderRadius:8,
                                fontSize:14,fontFamily:"inherit",
                                boxSizing:"border-box",resize:"vertical",
                                background:"#f0f8ff",outline:"none",lineHeight:1.65,
                            }}
                        />

                        {/* Send reply button */}
                        <button
                            onClick={sendReply}
                            disabled={replying || !replyText.trim()}
                            style={{
                                marginTop:10,width:"100%",padding:"11px 0",
                                background: replying || !replyText.trim() ? "#cbd5e0" : "linear-gradient(90deg,#3D6FD4,#1ABFAA)",
                                color:"white",border:"none",borderRadius:8,
                                fontWeight:700,fontSize:14,cursor: replying || !replyText.trim() ? "not-allowed" : "pointer",
                                transition:"opacity .2s",
                            }}
                        >
                            {replying ? "Sending Reply…" : (viewing.reply_message ? "✉️ Update & Resend Reply" : "✉️ Send Reply")}
                        </button>
                    </div>

                    {/* Footer actions */}
                    <div style={{ display:"flex",gap:10,justifyContent:"flex-end",borderTop:"1px solid #f0f0f0",paddingTop:16 }}>
                        <button
                            onClick={() => doDelete(viewing.id)}
                            style={{ padding:"8px 16px",background:"#fc8181",color:"white",border:"none",borderRadius:8,fontWeight:700,fontSize:13,cursor:"pointer" }}
                        >
                            🗑 Delete
                        </button>
                        <button
                            onClick={() => { setViewing(null); setReplyText(''); }}
                            style={{ padding:"8px 16px",background:"#e2e8f0",color:"#4a5568",border:"none",borderRadius:8,fontWeight:600,fontSize:13,cursor:"pointer" }}
                        >
                            Close
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
}

/* ══ CONTACT INFO SIDEBAR ══ */
function ContactInfoCard({ about }) {
    if (!about || (!about.address && !about.phone && !about.email)) return null;
    return (
        <div>
            <div style={{ background:"#1C2233",borderRadius:16,padding:24,color:"white",marginBottom:16 }}>
                <h3 style={{ fontSize:15,fontWeight:800,margin:"0 0 18px" }}>Our Info</h3>
                {[
                    about.address && ["📍","Address", about.address, null],
                    about.phone   && ["📞","Phone",   about.phone,   null],
                    about.email   && ["✉️","Email",   about.email,   `mailto:${about.email}`],
                ].filter(Boolean).map(([icon, label, val, href]) => (
                    <div key={label} style={{ display:"flex",gap:10,marginBottom:14 }}>
                        <span style={{ fontSize:18,flexShrink:0 }}>{icon}</span>
                        <div>
                            <div style={{ fontSize:10,color:"#a0aec0",fontFamily:"sans-serif",fontWeight:700,letterSpacing:".5px",marginBottom:2 }}>{label.toUpperCase()}</div>
                            {href
                                ? <a href={href} style={{ fontSize:13,color:"#F5C518",textDecoration:"none" }}>{val}</a>
                                : <div style={{ fontSize:13,color:"#e2e8f0" }}>{val}</div>
                            }
                        </div>
                    </div>
                ))}
            </div>
            <div style={{ background:"white",borderRadius:16,padding:20,boxShadow:"0 2px 12px rgba(0,0,0,.07)",fontFamily:"sans-serif" }}>
                <h3 style={{ fontSize:14,fontWeight:700,color:"#1C2233",margin:"0 0 12px" }}>Opening Hours</h3>
                {[["Mon – Fri","8:00 AM – 6:00 PM"],["Saturday","9:00 AM – 5:00 PM"],["Sunday","Closed"]].map(([day, hours]) => (
                    <div key={day} style={{ display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #f7fafc",fontSize:13 }}>
                        <span style={{ color:"#4a5568",fontWeight:500 }}>{day}</span>
                        <span style={{ color:hours==="Closed"?"#fc8181":"#48bb78",fontWeight:700 }}>{hours}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ══ MAIN EXPORT ══ */
export default function Contact() {
    const { user } = useStateContext();
    const isAdmin  = user?.role === 'admin';
    const isUser   = !!user && !isAdmin;

    const [tab,   setTab]   = useState(isAdmin ? 'inbox' : 'form');
    const [about, setAbout] = useState(null);

    useEffect(() => {
        axiosClient.get('/about')
            .then(res => setAbout(res.data?.data || res.data))
            .catch(() => {});
    }, []);

    // Tab configs per role
    const adminTabs = [["inbox","📩 Inbox"], ["form","📝 Contact Form"]];
    const userTabs  = [["form","📝 Send Message"], ["messages","📬 My Messages"]];
    const tabs      = isAdmin ? adminTabs : isUser ? userTabs : [];

    const showSidebar = tab === 'form' && about && (about.address || about.phone || about.email);

    return (
        <div style={{ fontFamily:"Georgia,serif" }}>

            {/* Hero */}
            <div style={{ background:"#1C2233",padding:"48px 24px 40px",position:"relative" }}>
                <div style={{ position:"absolute",bottom:0,left:0,right:0,height:4,background:BRAND }}/>
                <div style={{ maxWidth:800,margin:"0 auto",textAlign:"center" }}>
                    <div style={{ fontSize:38,marginBottom:10 }}>✉️</div>
                    <h1 style={{ fontSize:32,fontWeight:900,color:"white",margin:"0 0 8px" }}>Contact Us</h1>
                    <p style={{ color:"#a0aec0",fontSize:15,margin:0,fontFamily:"sans-serif" }}>We'd love to hear from you</p>
                </div>
            </div>

            {/* Tab bar — only for logged-in users */}
            {tabs.length > 0 && (
                <div style={{ background:"white",borderBottom:"2px solid #e2e8f0",display:"flex",gap:0,padding:"0 32px" }}>
                    {tabs.map(([id, label]) => (
                        <button
                            key={id}
                            onClick={() => setTab(id)}
                            style={{ padding:"14px 22px",background:"none",border:"none",borderBottom:tab===id?"3px solid #F07A1A":"3px solid transparent",color:tab===id?"#F07A1A":"#718096",fontWeight:tab===id?700:400,cursor:"pointer",fontSize:13,fontFamily:"sans-serif",marginBottom:-2 }}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            )}

            {/* Content */}
            <div style={{ maxWidth:tab==='inbox'?1100:980,margin:"0 auto",padding:"40px 24px" }}>

                {/* Admin inbox */}
                {isAdmin && tab === 'inbox' && <AdminInbox/>}

                {/* User: my messages */}
                {isUser && tab === 'messages' && <UserInbox user={user}/>}

                {/* Contact form (all roles, including guests) */}
                {tab === 'form' && (
                    <div style={{ display:"grid",gridTemplateColumns:showSidebar?"1fr 320px":"1fr",gap:24,alignItems:"start" }}>
                        <PublicForm user={user} about={about}/>
                        {showSidebar && <ContactInfoCard about={about}/>}
                    </div>
                )}

            </div>
        </div>
    );
}

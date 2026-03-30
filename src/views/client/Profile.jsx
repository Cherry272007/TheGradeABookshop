import { useEffect, useRef, useState } from 'react';
import axiosClient from '../../axios/axios-client';
import { useStateContext } from '../../contexts/ContextProvider';

const BRAND    = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";
const API_BASE = import.meta.env.VITE_API_BASE_URL;

const InputField = ({ label, value, onChange, type="text", placeholder, readOnly }) => (
    <div style={{ marginBottom:16 }}>
        <label style={{ display:"block",fontSize:13,fontWeight:600,color:"#4a5568",marginBottom:4 }}>{label}</label>
        <input type={type} value={value} onChange={e=>onChange&&onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly}
            style={{ width:"100%",padding:"10px 14px",border:"1px solid #e2e8f0",borderRadius:8,fontSize:13,boxSizing:"border-box",background:readOnly?"#f7fafc":"white",color:readOnly?"#a0aec0":"#1C2233" }}/>
    </div>
);

export default function Profile() {
    const { user, setUser } = useStateContext();
    const fileRef = useRef();

    const [profile,  setProfile]  = useState({ name:"", email:"", phone_number:"", address:"" });
    const [pwForm,   setPwForm]   = useState({ current_password:"", new_password:"", new_password_confirmation:"" });
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPrev, setAvatarPrev] = useState(null);
    const [loading,  setLoading]  = useState(true);
    const [saving,   setSaving]   = useState(false);
    const [pwSaving, setPwSaving] = useState(false);
    const [msg,      setMsg]      = useState(null);
    const [err,      setErr]      = useState(null);

    const showMsg = (m,isErr=false) => { isErr?setErr(m):setMsg(m); setTimeout(()=>{setMsg(null);setErr(null);},4000); };

    useEffect(() => {
        axiosClient.get('/me').then(res => {
            const u = res.data?.data || res.data;
            setProfile({ name:u.name||"", email:u.email||"", phone_number:u.phone_number||"", address:u.address||"" });
            setUser(prev=>({...prev,...u}));
            if (u.profile_image) {
                const url = u.profile_image.startsWith('http') ? u.profile_image : `${API_BASE}/storage/${u.profile_image}`;
                setAvatarPrev(`${url}?t=${Date.now()}`);
            }
        }).finally(()=>setLoading(false));
    }, []);

    const saveProfile = () => {
        setSaving(true); setMsg(null); setErr(null);
        const fd = new FormData();
        fd.append('name',         profile.name);
        fd.append('email',        profile.email);
        fd.append('phone_number', profile.phone_number);
        fd.append('address',      profile.address);
        if (avatarFile) fd.append('profile_image', avatarFile);

        axiosClient.post('/me/update', fd, { headers:{'Content-Type':'multipart/form-data'} })
            .then(() => {
                // Re-fetch /me to get the confirmed storage path
                return axiosClient.get('/me');
            })
            .then(res => {
                const u = res.data?.data || res.data;
                const ts = Date.now();
                // Merge into context — _imgTs forces navbar to bust cache
                setUser(prev => ({ ...prev, ...u, _imgTs: ts }));
                // Update local avatar preview — append ?t= to defeat browser cache
                if (u?.profile_image) {
                    const base = u.profile_image.startsWith('http')
                        ? u.profile_image
                        : `${API_BASE}/storage/${u.profile_image}`;
                    setAvatarPrev(`${base}?t=${ts}`);
                }
                setAvatarFile(null);
                showMsg("Profile updated successfully!");
            })
            .catch(e => {
                const errors = e.response?.data?.errors;
                const msg = errors ? Object.values(errors).map(v=>Array.isArray(v)?v[0]:v).join(', ') : (e.response?.data?.message||"Failed to update profile.");
                showMsg(msg, true);
            })
            .finally(()=>setSaving(false));
    };

    const changePassword = () => {
        // Client-side validation
        if (!pwForm.current_password) { showMsg("Please enter your current password.", true); return; }
        if (!pwForm.new_password)     { showMsg("Please enter a new password.", true); return; }
        if (pwForm.new_password.length < 8) { showMsg("New password must be at least 8 characters.", true); return; }
        if (pwForm.new_password !== pwForm.new_password_confirmation) { showMsg("New passwords do not match.", true); return; }

        setPwSaving(true); setMsg(null); setErr(null);
        axiosClient.post('/me/change-password', pwForm)
            .then(() => {
                showMsg("Password changed successfully!");
                setPwForm({ current_password:"", new_password:"", new_password_confirmation:"" });
            })
            .catch(e => {
                const errors = e.response?.data?.errors;
                const msg = errors ? Object.values(errors).map(v=>Array.isArray(v)?v[0]:v).join(', ') : (e.response?.data?.message||"Failed to change password.");
                showMsg(msg, true);
            })
            .finally(()=>setPwSaving(false));
    };

    const pickAvatar = (e) => {
        const f = e.target.files[0];
        if (!f) return;
        setAvatarFile(f);
        const r = new FileReader();
        r.onload = ev => setAvatarPrev(ev.target.result);
        r.readAsDataURL(f);
    };

    if (loading) return <div style={{ textAlign:"center",padding:80,color:"#a0aec0",fontFamily:"sans-serif" }}>Loading…</div>;

    return (
        <div style={{ maxWidth:680,margin:"0 auto",padding:"40px 24px",fontFamily:"sans-serif" }}>
            {/* Header */}
            <div style={{ display:"flex",alignItems:"center",gap:20,marginBottom:32 }}>
                {/* Clickable avatar */}
                <div style={{ position:"relative",flexShrink:0 }} onClick={()=>fileRef.current.click()} title="Change profile photo">
                    <div style={{ width:76,height:76,borderRadius:"50%",overflow:"hidden",background:BRAND,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",border:"3px solid white",boxShadow:"0 2px 12px rgba(0,0,0,.15)" }}>
                        {avatarPrev
                            ? <img src={avatarPrev} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }}/>
                            : <span style={{ fontSize:30,fontWeight:900,color:"white" }}>{(profile.name||"U")[0].toUpperCase()}</span>
                        }
                    </div>
                    <div style={{ position:"absolute",bottom:0,right:0,background:"#F07A1A",color:"white",borderRadius:"50%",width:22,height:22,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,cursor:"pointer",border:"2px solid white" }}>✏</div>
                    <input ref={fileRef} type="file" accept="image/*" onChange={pickAvatar} style={{ display:"none" }}/>
                </div>
                <div>
                    <h1 style={{ fontSize:22,fontWeight:900,color:"#1C2233",margin:0,fontFamily:"Georgia,serif" }}>{profile.name}</h1>
                    <p style={{ color:"#718096",fontSize:13,margin:"4px 0 0" }}>{profile.email}</p>
                    <span style={{ fontSize:11,background:"#faf5ff",color:"#5B4FCF",padding:"2px 8px",borderRadius:10,fontWeight:700,textTransform:"capitalize" }}>{user?.role||"user"}</span>
                    {avatarFile && <div style={{ fontSize:11,color:"#F07A1A",marginTop:4,fontWeight:600 }}>📷 New photo selected — save to apply</div>}
                </div>
            </div>

            {/* Feedback */}
            {msg && <div style={{ background:"#f0fff4",border:"1px solid #9ae6b4",borderRadius:8,padding:"10px 14px",marginBottom:20,color:"#276749",fontSize:13 }}>✅ {msg}</div>}
            {err && <div style={{ background:"#fff5f5",border:"1px solid #fc8181",borderRadius:8,padding:"10px 14px",marginBottom:20,color:"#c53030",fontSize:13 }}>⚠️ {err}</div>}

            {/* Profile form */}
            <div style={{ background:"white",borderRadius:12,padding:24,boxShadow:"0 1px 8px rgba(0,0,0,.06)",marginBottom:20 }}>
                <h2 style={{ fontSize:16,fontWeight:800,color:"#1C2233",margin:"0 0 18px" }}>Profile Information</h2>
                <InputField label="Full Name"    value={profile.name}         onChange={v=>setProfile(p=>({...p,name:v}))}         placeholder="Your name"/>
                <InputField label="Email"        value={profile.email}        onChange={v=>setProfile(p=>({...p,email:v}))}        placeholder="your@email.com"/>
                <InputField label="Phone"        value={profile.phone_number} onChange={v=>setProfile(p=>({...p,phone_number:v}))} placeholder="012 345 678"/>
                <InputField label="Address"      value={profile.address}      onChange={v=>setProfile(p=>({...p,address:v}))}      placeholder="Your address"/>
                <button onClick={saveProfile} disabled={saving} style={{ padding:"9px 24px",background:saving?"#cbd5e0":"#1C2233",color:"white",border:"none",borderRadius:8,fontWeight:700,cursor:saving?"not-allowed":"pointer",fontSize:13 }}>
                    {saving?"Saving…":"Save Changes"}
                </button>
            </div>

            {/* Change password */}
            <div style={{ background:"white",borderRadius:12,padding:24,boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                <h2 style={{ fontSize:16,fontWeight:800,color:"#1C2233",margin:"0 0 18px" }}>Change Password</h2>
                <InputField label="Current Password"       type="password" value={pwForm.current_password}         onChange={v=>setPwForm(p=>({...p,current_password:v}))}         placeholder="••••••••"/>
                <InputField label="New Password"           type="password" value={pwForm.new_password}             onChange={v=>setPwForm(p=>({...p,new_password:v}))}             placeholder="Min 8 characters"/>
                <InputField label="Confirm New Password"   type="password" value={pwForm.new_password_confirmation} onChange={v=>setPwForm(p=>({...p,new_password_confirmation:v}))} placeholder="Repeat new password"/>
                <button onClick={changePassword} disabled={pwSaving} style={{ padding:"9px 24px",background:pwSaving?"#cbd5e0":"#F07A1A",color:"white",border:"none",borderRadius:8,fontWeight:700,cursor:pwSaving?"not-allowed":"pointer",fontSize:13 }}>
                    {pwSaving?"Updating…":"Change Password"}
                </button>
            </div>
        </div>
    );
}

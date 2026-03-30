import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../../axios/axios-client';

const BRAND = "linear-gradient(135deg,#F5C518,#F07A1A,#1ABFAA,#3D6FD4)";

function Logo() {
    return <img src="/image.png" alt="Grade A" width={52} height={52} style={{ objectFit:"contain" }}/>;
}

function Field({ label, name, type="text", placeholder, value, onChange, error, hint }) {
    const [show, setShow] = useState(false);
    const isPassword = type === "password";
    return (
        <div style={{ marginBottom:14 }}>
            <label htmlFor={name} style={{ display:"block", fontSize:13, fontWeight:600, color:"#4a5568", marginBottom:5 }}>
                {label}
            </label>
            <div style={{ position:"relative" }}>
                <input
                    id={name}
                    name={name}
                    type={isPassword ? (show ? "text" : "password") : type}
                    autoComplete={name}
                    placeholder={placeholder}
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    style={{
                        width:"100%", padding:"10px 14px",
                        paddingRight: isPassword ? 40 : 14,
                        border:`1px solid ${error ? "#fc8181" : "#e2e8f0"}`,
                        borderRadius:8, fontSize:14, boxSizing:"border-box", outline:"none",
                    }}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShow(s => !s)}
                        style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#a0aec0", fontSize:16, padding:0 }}
                    >
                        {show ? "🙈" : "👁"}
                    </button>
                )}
            </div>
            {error && <p style={{ color:"#c53030", fontSize:12, margin:"4px 0 0" }}>⚠ {error}</p>}
            {hint && !error && <p style={{ color:"#a0aec0", fontSize:11, margin:"4px 0 0" }}>{hint}</p>}
        </div>
    );
}

// Password strength checker
function PasswordStrength({ password }) {
    if (!password) return null;
    const checks = [
        { label:"8+ characters",  ok: password.length >= 8 },
        { label:"Uppercase",       ok: /[A-Z]/.test(password) },
        { label:"Lowercase",       ok: /[a-z]/.test(password) },
        { label:"Number",          ok: /[0-9]/.test(password) },
        { label:"Symbol (!@#…)",   ok: /[^A-Za-z0-9]/.test(password) },
    ];
    const passed = checks.filter(c => c.ok).length;
    const colors = ["#fc8181","#fc8181","#f6ad55","#68d391","#48bb78"];
    const labels = ["Very weak","Weak","Fair","Good","Strong"];
    return (
        <div style={{ marginBottom:14 }}>
            <div style={{ display:"flex", gap:4, marginBottom:6 }}>
                {checks.map((c, i) => (
                    <div key={i} style={{ flex:1, height:4, borderRadius:2, background: i < passed ? colors[passed-1] : "#e2e8f0", transition:"background .3s" }}/>
                ))}
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    {checks.map((c, i) => (
                        <span key={i} style={{ fontSize:11, color: c.ok ? "#48bb78" : "#a0aec0", fontWeight: c.ok ? 700 : 400 }}>
                            {c.ok ? "✓" : "·"} {c.label}
                        </span>
                    ))}
                </div>
                <span style={{ fontSize:11, fontWeight:700, color:colors[passed-1]||"#a0aec0", flexShrink:0 }}>
                    {labels[passed-1]||""}
                </span>
            </div>
        </div>
    );
}

export default function Register() {
    const navigate = useNavigate();
    const [form,    setForm]    = useState({ name:"", email:"", phone_number:"", address:"", password:"", password_confirmation:"" });
    const [errors,  setErrors]  = useState({});
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const validate = () => {
        const errs = {};
        if (!form.name.trim())               errs.name = "Full name is required.";
        if (!form.email.trim())              errs.email = "Email is required.";
        if (!form.phone_number.trim())       errs.phone_number = "Phone number is required.";
        if (!form.address.trim())            errs.address = "Address is required.";
        if (!form.password)                  errs.password = "Password is required.";
        else if (form.password.length < 8)   errs.password = "At least 8 characters.";
        else if (!/[A-Z]/.test(form.password)) errs.password = "Must include uppercase letter.";
        else if (!/[a-z]/.test(form.password)) errs.password = "Must include lowercase letter.";
        else if (!/[0-9]/.test(form.password)) errs.password = "Must include a number.";
        else if (!/[^A-Za-z0-9]/.test(form.password)) errs.password = "Must include a symbol (!@#…).";
        if (form.password !== form.password_confirmation) errs.password_confirmation = "Passwords do not match.";
        return errs;
    };

    const onSubmit = e => {
        e.preventDefault();
        const clientErrs = validate();
        if (Object.keys(clientErrs).length) { setErrors(clientErrs); return; }
        setErrors({});
        setLoading(true);

        axiosClient.post('/register', form)
            .then(() => {
                setSuccess(true);
                setTimeout(() => navigate('/login'), 2000);
            })
            .catch(err => {
                const res = err.response;
                if (res?.status === 422) {
                    // Controller returns { status:'error', message: errors_object }
                    const raw = res.data?.message || res.data?.errors || {};
                    if (typeof raw === 'object' && !Array.isArray(raw)) {
                        // Normalise each field: could be array or string
                        const normalised = {};
                        Object.entries(raw).forEach(([k,v]) => {
                            normalised[k] = Array.isArray(v) ? v[0] : v;
                        });
                        setErrors(normalised);
                    } else {
                        setErrors({ general: String(raw) });
                    }
                } else {
                    setErrors({ general: res?.data?.message || "Registration failed. Please try again." });
                }
            })
            .finally(() => setLoading(false));
    };

    return (
        <div style={{
            minHeight:"100vh", display:"flex",
            background:"linear-gradient(135deg,#1C2233 0%,#2d3748 50%,#1a365d 100%)",
            alignItems:"center", justifyContent:"center",
            fontFamily:"'Segoe UI',sans-serif", padding:20,
        }}>
            <div style={{ position:"fixed", left:0, top:0, bottom:0, width:8, background:BRAND }}/>
            <div style={{ position:"fixed", right:0, top:0, bottom:0, width:8, background:BRAND }}/>

            <div style={{
                background:"white", borderRadius:16, padding:"36px 36px 28px",
                width:"100%", maxWidth:440,
                boxShadow:"0 20px 60px rgba(0,0,0,.4)",
            }}>
                {/* Header */}
                <div style={{ textAlign:"center", marginBottom:24 }}>
                    <Logo/>
                    <div style={{ marginTop:10, fontSize:20, fontWeight:800, color:"#1C2233" }}>Create Account</div>
                    <div style={{ fontSize:11, background:BRAND, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", fontWeight:700, letterSpacing:2 }}>
                        THE GRADE A BOOK SHOP
                    </div>
                </div>

                {/* Success banner */}
                {success && (
                    <div style={{ background:"#f0fff4", border:"1px solid #9ae6b4", borderRadius:10, padding:"14px 16px", marginBottom:16, textAlign:"center" }}>
                        <div style={{ fontSize:24, marginBottom:4 }}>🎉</div>
                        <div style={{ fontWeight:700, color:"#276749", fontSize:14 }}>Account created successfully!</div>
                        <div style={{ color:"#48bb78", fontSize:12, marginTop:2 }}>Redirecting to login…</div>
                    </div>
                )}

                {/* General error */}
                {errors.general && (
                    <div style={{ background:"#fff5f5", border:"1px solid #fc8181", borderRadius:8, padding:"10px 14px", marginBottom:14 }}>
                        <p style={{ color:"#c53030", fontSize:13, margin:0 }}>⚠ {errors.general}</p>
                    </div>
                )}

                {!success && (
                    <form onSubmit={onSubmit} noValidate>
                        <Field label="Full Name *"        name="name"                  placeholder="Chan Sovannary"       value={form.name}                  onChange={v=>set('name',v)}                  error={errors.name} />
                        <Field label="Email Address *"    name="email"     type="email" placeholder="you@example.com"      value={form.email}                 onChange={v=>set('email',v)}                 error={errors.email} />
                        <Field label="Phone Number *"     name="phone_number"          placeholder="012 345 678"          value={form.phone_number}          onChange={v=>set('phone_number',v)}          error={errors.phone_number} />
                        <Field label="Address *"          name="address"               placeholder="Street, City"         value={form.address}               onChange={v=>set('address',v)}               error={errors.address} />
                        <Field
                            label="Password *"
                            name="new-password"
                            type="password"
                            placeholder="Min 8 chars, upper, lower, number, symbol"
                            value={form.password}
                            onChange={v=>set('password',v)}
                            error={errors.password}
                        />
                        <PasswordStrength password={form.password}/>
                        <Field
                            label="Confirm Password *"
                            name="password_confirmation"
                            type="password"
                            placeholder="Repeat password"
                            value={form.password_confirmation}
                            onChange={v=>set('password_confirmation',v)}
                            error={errors.password_confirmation}
                        />

                        <button type="submit" disabled={loading} style={{
                            width:"100%", padding:"11px 0",
                            background: loading ? "#cbd5e0" : "#F07A1A",
                            color:"white", border:"none", borderRadius:8,
                            fontSize:15, fontWeight:700,
                            cursor: loading ? "not-allowed" : "pointer", marginTop:4,
                        }}>
                            {loading ? "Creating account…" : "Create Account"}
                        </button>
                    </form>
                )}

                <div style={{ height:2, background:BRAND, borderRadius:1, margin:"20px 0 14px" }}/>
                <p style={{ textAlign:"center", fontSize:13, color:"#718096", margin:0 }}>
                    Already have an account?{" "}
                    <Link to="/login" style={{ color:"#F07A1A", fontWeight:700, textDecoration:"none" }}>Login</Link>
                </p>
            </div>
        </div>
    );
}

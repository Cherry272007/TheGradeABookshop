import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../../axios/axios-client';
import { useStateContext } from '../../contexts/ContextProvider';

const BRAND = "linear-gradient(135deg,#F5C518,#F07A1A,#1ABFAA,#3D6FD4)";

function GradeALogo({ size = 52 }) {
    return <img src="/image.png" alt="Grade A" width={size} height={size} style={{ objectFit:"contain" }}/>;
}

export default function Login() {
    const emailRef = useRef();
    const passwordRef = useRef();
    const { setUser, setToken } = useStateContext();
    const [errors, setErrors] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false); // NEW
    const navigate = useNavigate();

    const onSubmit = (e) => {
        e.preventDefault();
        setErrors(null);
        setLoading(true);

        axiosClient.post('/login', {
            email: emailRef.current.value,
            password: passwordRef.current.value,
        })
        .then(({ data }) => {
            setUser(data.user);
            setToken(data.token);
            navigate('/shop'); // role-based redirect
        })
        .catch(err => {
            const res = err.response;
            if (res?.status === 422 && res.data?.errors) {
                setErrors(res.data.errors);
            } else {
                setErrors({ general: [res?.data?.message || "Invalid credentials. Please try again."] });
            }
        })
        .finally(() => setLoading(false));
    };

    return (
        <div style={{
            minHeight: "100vh", display: "flex",
            background: "linear-gradient(135deg, #1C2233 0%, #2d3748 50%, #1a365d 100%)",
            alignItems: "center", justifyContent: "center",
            fontFamily: "'Segoe UI', sans-serif", padding: 20,
        }}>
            {/* Decorative book spines */}
            <div style={{ position: "fixed", left: 0, top: 0, bottom: 0, width: 8, background: BRAND }} />
            <div style={{ position: "fixed", right: 0, top: 0, bottom: 0, width: 8, background: BRAND }} />

            <div style={{
                background: "white", borderRadius: 16, padding: "40px 40px 32px",
                width: "100%", maxWidth: 420,
                boxShadow: "0 20px 60px rgba(0,0,0,.4)",
            }}>
                {/* Brand header */}
                <div style={{ textAlign: "center", marginBottom: 28 }}>
                    <GradeALogo size={52} />
                    <div style={{ marginTop: 10, fontSize: 20, fontWeight: 800, color: "#1C2233" }}>The Grade A</div>
                    <div style={{ fontSize: 11, background: BRAND, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontWeight: 700, letterSpacing: 2 }}>BOOK SHOP</div>
                    <div style={{ marginTop: 8, color: "#718096", fontSize: 14 }}>Sign in to your account</div>
                </div>

                {/* Errors */}
                {errors && (
                    <div style={{ background: "#fff5f5", border: "1px solid #fc8181", borderRadius: 8, padding: "10px 14px", marginBottom: 16 }}>
                        {Object.keys(errors).map(k => (
                            <p key={k} style={{ color: "#c53030", fontSize: 13, margin: "2px 0" }}>{errors[k][0]}</p>
                        ))}
                    </div>
                )}

                {/* Form */}
                <div>
                    <div style={{ marginBottom: 14 }}>
                        <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#4a5568", marginBottom: 5 }}>Email address</label>
                        <input ref={emailRef} id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com"
                            style={{ width: "100%", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, boxSizing: "border-box", outline: "none" }}
                        />
                    </div>

                    <div style={{ marginBottom: 20 }}>
                        <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#4a5568", marginBottom: 5 }}>Password</label>
                        <div style={{ position: "relative" }}>
                            <input
                                ref={passwordRef}
                                id="current-password"
                                name="current-password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="current-password"
                                placeholder="••••••••"
                                style={{ width: "100%", padding: "10px 14px", paddingRight: 40, border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, boxSizing: "border-box", outline: "none" }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(s => !s)}
                                style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#a0aec0", fontSize:16, padding:0 }}
                            >
                                {showPassword ? "🙈" : "👁"}
                            </button>
                        </div>
                    </div>

                    <button onClick={onSubmit} disabled={loading} style={{
                        width: "100%", padding: "11px 0", background: loading ? "#cbd5e0" : "#1C2233",
                        color: "white", border: "none", borderRadius: 8, fontSize: 15, fontWeight: 700,
                        cursor: loading ? "not-allowed" : "pointer", transition: "background .2s",
                    }}>
                        {loading ? "Signing in…" : "Login"}
                    </button>
                </div>

                <div style={{ height: 2, background: "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#3D6FD4)", borderRadius: 1, margin: "22px 0 16px" }} />

                <p style={{ textAlign: "center", fontSize: 13, color: "#718096", margin: 0 }}>
                    Don't have an account?{" "}
                    <Link to="/register" style={{ color: "#F07A1A", fontWeight: 700, textDecoration: "none" }}>Register</Link>
                </p>
            </div>
        </div>
    );
}
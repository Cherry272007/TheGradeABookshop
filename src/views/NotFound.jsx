import { Link, useNavigate } from 'react-router-dom';

const BRAND = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#29B6D8,#3D6FD4)";

export default function NotFound() {
    const navigate = useNavigate();

    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#1C2233",
            color: "white",
            fontFamily: "Georgia, serif",
            textAlign: "center",
            padding: 24,
        }}>
            {/* Decorative spine lines */}
            <div style={{ position:"fixed", left:0, top:0, bottom:0, width:6, background:BRAND }} />
            <div style={{ position:"fixed", right:0, top:0, bottom:0, width:6, background:BRAND }} />

            <div style={{
                fontSize: 96,
                fontWeight: 900,
                background: BRAND,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                lineHeight: 1,
                marginBottom: 8,
            }}>
                404
            </div>

            <h1 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 10px", color: "white" }}>
                Page Not Found
            </h1>

            <p style={{
                color: "#8892a4",
                maxWidth: 320,
                marginBottom: 36,
                fontStyle: "italic",
                fontSize: 15,
                lineHeight: 1.6,
            }}>
                Looks like this page has been shelved in the wrong section.
            </p>

            <div style={{ display: "flex", gap: 12 }}>
                <button
                    onClick={() => navigate(-1)}
                    style={{
                        padding: "10px 22px",
                        background: "transparent",
                        border: "1px solid #4a5568",
                        color: "#a0aec0",
                        borderRadius: 8,
                        cursor: "pointer",
                        fontFamily: "sans-serif",
                        fontSize: 14,
                    }}
                >
                    ← Go Back
                </button>
                <Link
                    to="/shop"
                    style={{
                        padding: "10px 22px",
                        background: "#F07A1A",
                        color: "white",
                        borderRadius: 8,
                        textDecoration: "none",
                        fontWeight: 700,
                        fontFamily: "sans-serif",
                        fontSize: 14,
                    }}
                >
                    Back to Shop
                </Link>
            </div>
        </div>
    );
}

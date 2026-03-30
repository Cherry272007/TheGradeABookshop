import { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axiosClient from '../../axios/axios-client';
import { useStateContext } from '../../contexts/ContextProvider';

const BRAND = "linear-gradient(90deg,#F5C518,#F07A1A,#1ABFAA,#3D6FD4)";

const QR_IMAGE = "/qr-payment.png";

const PAYMENT_METHODS = [
    { id: "qr",  label: "QR Payment",        icon: "📱", desc: "Scan with ACLEDA / any KHQR app" },
    { id: "cod", label: "Cash on Delivery",   icon: "💵", desc: "Pay when your order arrives" },
];

function Field({ label, value, onChange, placeholder, error, name, type="text" }) {
    return (
        <div style={{ marginBottom: 14 }}>
            <label htmlFor={name} style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#4a5568", marginBottom: 4 }}>{label}</label>
            <input
                id={name}
                name={name}
                type={type}
                autoComplete={name}
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                style={{
                    width: "100%", padding: "9px 12px",
                    border: `1px solid ${error ? "#fc8181" : "#e2e8f0"}`,
                    borderRadius: 8, fontSize: 13, boxSizing: "border-box", outline: "none",
                }}
            />
            {error && <p style={{ color: "#e53e3e", fontSize: 11, margin: "3px 0 0" }}>⚠ {error}</p>}
        </div>
    );
}

function SuccessModal({ orderNumber, onClose }) {
    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,.55)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 3000, padding: 20,
        }}>
            <div style={{
                background: "white", borderRadius: 20, padding: "40px 36px",
                maxWidth: 420, width: "100%", textAlign: "center",
                boxShadow: "0 24px 80px rgba(0,0,0,.3)",
            }}>
                <div style={{
                    width: 72, height: 72, borderRadius: "50%",
                    background: "linear-gradient(135deg,#48bb78,#38a169)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 20px",
                    boxShadow: "0 8px 24px rgba(72,187,120,.4)",
                }}>
                    <span style={{ fontSize: 36, color: "white" }}>✓</span>
                </div>
                <h2 style={{ fontSize: 22, fontWeight: 900, color: "#1C2233", margin: "0 0 8px", fontFamily: "Georgia,serif" }}>
                    Order Placed!
                </h2>
                <p style={{ color: "#718096", fontSize: 14, margin: "0 0 6px" }}>
                    Your order has been placed successfully.
                </p>
                {orderNumber && (
                    <p style={{ color: "#5B4FCF", fontSize: 13, fontWeight: 700, margin: "0 0 24px" }}>
                        Order: <span style={{ background: "#faf5ff", padding: "2px 10px", borderRadius: 8 }}>{orderNumber}</span>
                    </p>
                )}
                <button
                    onClick={onClose}
                    style={{
                        width: "100%", padding: "12px 0",
                        background: "#F07A1A",
                        color: "white", border: "none", borderRadius: 10,
                        fontWeight: 700, fontSize: 15, cursor: "pointer",
                    }}
                >
                    View My Orders 📦
                </button>
            </div>
        </div>
    );
}

export default function Checkout() {
    const location   = useLocation();
    const buyNowItem = location.state?.buyNowItem || null;

    // If coming from Buy Now, use only that item — never touch the real cart
    const cart = buyNowItem
        ? [buyNowItem]
        : JSON.parse(localStorage.getItem('cart') || '[]');

    const { user, token } = useStateContext();
    const navigate = useNavigate();

    const [step,       setStep]      = useState(1);
    const [payment,    setPayment]   = useState("qr");
    const [address,    setAddress]   = useState({ name: "", street: "", city: "", phone: "", country: "Cambodia" });
    const [fieldErrs,  setFieldErrs] = useState({});
    const [loading,    setLoading]   = useState(false);
    const [error,      setError]     = useState(null);
    const [success,    setSuccess]   = useState(false);
    const [orderNum,   setOrderNum]  = useState(null);

    useEffect(() => {
        if (user?.name)         setAddress(a => ({ ...a, name: user.name }));
        if (user?.phone_number) setAddress(a => ({ ...a, phone: user.phone_number }));
    }, [user?.id]);

    const subtotal = cart.reduce((s, i) => s + parseFloat(i.price || 0) * i.qty, 0);
    const delivery = 1.38;
    const total    = subtotal + delivery;

    const validateDelivery = () => {
        const errs = {};
        if (!address.name.trim())   errs.name   = "Full name is required.";
        if (!address.street.trim()) errs.street = "Street address is required.";
        if (!address.city.trim())   errs.city   = "City is required.";
        if (!address.phone.trim())  errs.phone  = "Phone number is required.";
        setFieldErrs(errs);
        return Object.keys(errs).length === 0;
    };

    const goToPayment = () => {
        if (!token) { navigate('/login'); return; }
        if (validateDelivery()) setStep(2);
    };

    const placeOrder = () => {
        setError(null);
        setLoading(true);

        const payload = {
            address:        `${address.street}, ${address.city}, ${address.country}`,
            phone:          address.phone,
            payment_method: payment === "qr" ? "cod" : payment,
            items: cart.map(i => ({
                id:  i.id,
                qty: i.qty,
            })),
        };

        axiosClient.post('/me/orders', payload)
            .then(res => {
                // Only clear localStorage cart if this was a normal cart checkout
                if (!buyNowItem) {
                    localStorage.removeItem('cart');
                }
                const orderNumber = res.data?.order?.order_number || (res.data?.order?.id ? `ORD-${res.data.order.id}` : null);
                setOrderNum(orderNumber);
                setSuccess(true);
            })
            .catch(e => {
                const data = e.response?.data;
                setError(data?.message || "Failed to place order.");
            })
            .finally(() => setLoading(false));
    };

    const StepBar = () => {
        const steps = ["Delivery", "Payment", "Confirm"];
        return (
            <div style={{ display: "flex", alignItems: "center", marginBottom: 28, fontFamily: "sans-serif" }}>
                {steps.map((s, i) => (
                    <div key={s} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none" }}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <div style={{
                                width: 28, height: 28, borderRadius: "50%",
                                background: step > i + 1 ? "#48bb78" : step === i + 1 ? "#F07A1A" : "#e2e8f0",
                                color: step >= i + 1 ? "white" : "#a0aec0",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontWeight: 800, fontSize: 12,
                            }}>
                                {step > i + 1 ? "✓" : i + 1}
                            </div>
                            <span style={{ fontSize: 11, marginTop: 4, fontWeight: step === i + 1 ? 700 : 400, color: step === i + 1 ? "#F07A1A" : "#a0aec0" }}>{s}</span>
                        </div>
                        {i < steps.length - 1 && (
                            <div style={{ flex: 1, height: 2, background: step > i + 1 ? "#48bb78" : "#e2e8f0", margin: "0 6px", marginBottom: 18 }} />
                        )}
                    </div>
                ))}
            </div>
        );
    };

    if (cart.length === 0) return (
        <div style={{ textAlign: "center", padding: 80, fontFamily: "sans-serif" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
            <p style={{ color: "#718096" }}>Your cart is empty.</p>
            <Link to="/shop/books" style={{ color: "#F07A1A", fontWeight: 700 }}>Browse Books</Link>
        </div>
    );

    return (
        <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 24px", fontFamily: "sans-serif" }}>
            {success && <SuccessModal orderNumber={orderNum} onClose={() => navigate('/shop/my-orders')} />}

            <h1 style={{ fontSize: 26, fontWeight: 900, color: "#1C2233", margin: "0 0 6px", fontFamily: "Georgia,serif" }}>
                {buyNowItem ? "Quick Checkout" : "Checkout"}
            </h1>
            <div style={{ height: 3, background: BRAND, borderRadius: 2, maxWidth: 100, marginBottom: 24 }} />

            <StepBar />

            {error && (
                <div style={{ background: "#fff5f5", border: "1px solid #fc8181", borderRadius: 8, padding: "10px 14px", marginBottom: 20, color: "#c53030", fontSize: 13 }}>
                    ⚠️ {error}
                </div>
            )}

            <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "flex-start" }}>
                <div style={{ flex: 1, minWidth: 300 }}>

                    {/* STEP 1 — Delivery */}
                    {step === 1 && (
                        <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 1px 8px rgba(0,0,0,.06)" }}>
                            <h2 style={{ fontSize: 15, fontWeight: 800, color: "#1C2233", margin: "0 0 18px" }}>📦 Delivery Information</h2>
                            <Field label="Full Name *"      name="name"      value={address.name}    onChange={v => setAddress(a=>({...a,name:v}))}    placeholder="Full Name"    error={fieldErrs.name} />
                            <Field label="Street Address *" name="street"    value={address.street}  onChange={v => setAddress(a=>({...a,street:v}))}  placeholder="123 Street"   error={fieldErrs.street} />
                            <Field label="City *"           name="city"      value={address.city}    onChange={v => setAddress(a=>({...a,city:v}))}    placeholder="Phnom Penh"   error={fieldErrs.city} />
                            <Field label="Phone Number *"   name="phone"     value={address.phone}   onChange={v => setAddress(a=>({...a,phone:v}))}   placeholder="012 345 678"  error={fieldErrs.phone} />
                            <Field label="Country"          name="country"   value={address.country} onChange={v => setAddress(a=>({...a,country:v}))} placeholder="Cambodia" />
                            <button onClick={goToPayment} style={{ width: "100%", padding: "11px 0", background: "#1C2233", color: "white", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer", fontSize: 14, marginTop: 4 }}>
                                Continue to Payment →
                            </button>
                        </div>
                    )}

                    {/* STEP 2 — Payment */}
                    {step === 2 && (
                        <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 1px 8px rgba(0,0,0,.06)" }}>
                            <h2 style={{ fontSize: 15, fontWeight: 800, color: "#1C2233", margin: "0 0 18px" }}>💳 Payment Method</h2>
                            {PAYMENT_METHODS.map(m => (
                                <div key={m.id} onClick={() => setPayment(m.id)} style={{
                                    display: "flex", alignItems: "center", gap: 12,
                                    padding: "12px 16px", borderRadius: 10, marginBottom: 10, cursor: "pointer",
                                    border: `2px solid ${payment === m.id ? "#F07A1A" : "#e2e8f0"}`,
                                    background: payment === m.id ? "#fff8f0" : "white",
                                }}>
                                    <div style={{ width: 20, height: 20, borderRadius: "50%", border: `2px solid ${payment === m.id ? "#F07A1A" : "#cbd5e0"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        {payment === m.id && <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#F07A1A" }} />}
                                    </div>
                                    <span style={{ fontSize: 18 }}>{m.icon}</span>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: 14, color: "#1C2233" }}>{m.label}</div>
                                        <div style={{ fontSize: 12, color: "#718096" }}>{m.desc}</div>
                                    </div>
                                </div>
                            ))}

                            {payment === "qr" && (
                                <div style={{ marginTop: 20, background: "#f7fafc", borderRadius: 12, padding: 20, textAlign: "center", border: "1px solid #e2e8f0" }}>
                                    <p style={{ fontSize: 13, color: "#4a5568", margin: "0 0 14px", fontWeight: 600 }}>Scan with ACLEDA or any KHQR app</p>
                                    <img src={QR_IMAGE} alt="KHQR" style={{ width: 220, height: "auto", borderRadius: 10 }} />
                                    <div style={{ marginTop: 14, background: "white", borderRadius: 8, padding: "10px 16px", border: "1px dashed #F07A1A", display: "inline-block" }}>
                                        <span style={{ fontSize: 13, color: "#718096" }}>Amount: </span>
                                        <span style={{ fontSize: 18, fontWeight: 900, color: "#F07A1A" }}>${total.toFixed(2)}</span>
                                    </div>
                                </div>
                            )}

                            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                                <button onClick={() => setStep(1)} style={{ flex: 1, padding: "10px 0", background: "#f7fafc", border: "1px solid #e2e8f0", borderRadius: 8, cursor: "pointer" }}>← Back</button>
                                <button onClick={() => setStep(3)} style={{ flex: 2, padding: "10px 0", background: "#1C2233", color: "white", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>Review Order →</button>
                            </div>
                        </div>
                    )}

                    {/* STEP 3 — Confirm */}
                    {step === 3 && (
                        <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 1px 8px rgba(0,0,0,.06)" }}>
                            <h2 style={{ fontSize: 15, fontWeight: 800, color: "#1C2233", margin: "0 0 18px" }}>✅ Review Your Order</h2>
                            <div style={{ background: "#f7fafc", borderRadius: 8, padding: "12px 16px", marginBottom: 12, fontSize: 13 }}>
                                <div style={{ fontWeight: 700, color: "#4a5568", marginBottom: 6 }}>📦 Delivering To</div>
                                <div style={{ color: "#1C2233", fontWeight: 600 }}>{address.name}</div>
                                <div style={{ color: "#718096" }}>{address.street}, {address.city}</div>
                                <div style={{ color: "#718096" }}>{address.phone}</div>
                            </div>
                            <div style={{ display: "flex", gap: 10 }}>
                                <button onClick={() => setStep(2)} style={{ flex: 1, padding: "10px 0", background: "#f7fafc", border: "1px solid #e2e8f0", borderRadius: 8, cursor: "pointer" }}>← Back</button>
                                <button onClick={placeOrder} disabled={loading} style={{
                                    flex: 2, padding: "10px 0", background: loading ? "#cbd5e0" : "#F07A1A",
                                    color: "white", border: "none", borderRadius: 8, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer"
                                }}>
                                    {loading ? "Placing Order…" : "Place Order ✓"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar Summary */}
                <div style={{ width: 260, flexShrink: 0 }}>
                    <div style={{ background: "white", borderRadius: 12, padding: 20, boxShadow: "0 1px 8px rgba(0,0,0,.06)", position: "sticky", top: 80 }}>
                        <h2 style={{ fontSize: 14, fontWeight: 800, color: "#1C2233", margin: "0 0 14px" }}>Order Summary</h2>
                        {/* {buyNowItem && (
                            // <div style={{ fontSize: 11, color: "#F07A1A", fontWeight: 700, marginBottom: 10, background: "#fff8f0", borderRadius: 6, padding: "4px 8px" }}>
                            //     ⚡ Buy Now — cart not affected
                            // </div>
                        )} */}
                        {cart.map(i => (
                            <div key={i.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 8 }}>
                                <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i.title} ×{i.qty}</span>
                                <span style={{ fontWeight: 700 }}>${(parseFloat(i.price || 0) * i.qty).toFixed(2)}</span>
                            </div>
                        ))}
                        <div style={{ height: 1, background: "#f0f4f8", margin: "10px 0" }} />
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#718096" }}>
                            <span>Subtotal</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#718096", marginTop: 5 }}>
                            <span>Delivery</span>
                            <span>$1.38</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 900, color: "#1C2233", marginTop: 8, borderTop: "2px solid #f7fafc", paddingTop: 8 }}>
                            <span>Total</span>
                            <span style={{ color: "#F07A1A" }}>${total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

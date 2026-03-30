import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosClient from '../../axios/axios-client';

const STATUS_COLORS = {
    delivered:  { bg:"#f0fff4", text:"#276749", dot:"#48bb78" },
    processing: { bg:"#fffbeb", text:"#92400e", dot:"#f6ad55" },
    shipped:    { bg:"#ebf8ff", text:"#1a365d", dot:"#63b3ed" },
    cancelled:  { bg:"#fff5f5", text:"#742a2a", dot:"#fc8181" },
    pending:    { bg:"#faf5ff", text:"#44337a", dot:"#9f7aea" },
};
const STEPS = ["pending","processing","shipped","delivered"];

function Badge({ status }) {
    const c = STATUS_COLORS[status] || STATUS_COLORS.pending;
    return (
        <span style={{ display:"inline-flex",alignItems:"center",gap:5,background:c.bg,color:c.text,padding:"4px 12px",borderRadius:20,fontSize:13,fontWeight:700,textTransform:"capitalize" }}>
            <span style={{ width:8,height:8,borderRadius:"50%",background:c.dot,display:"inline-block" }}/>{status||"pending"}
        </span>
    );
}

function Row({ label, value, bold, orange }) {
    return (
        <div style={{ display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #f7fafc",fontSize:13 }}>
            <span style={{ color:"#718096" }}>{label}</span>
            <span style={{ fontWeight:bold?800:500, color:orange?"#F07A1A":"#1C2233" }}>{value}</span>
        </div>
    );
}

export default function OrderDetail() {
    const { id } = useParams();
    const [order,   setOrder]   = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axiosClient.get(`/me/orders/${id}`)
            .then(res => setOrder(res.data?.data || res.data))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <div style={{ textAlign:"center",padding:80,color:"#a0aec0",fontFamily:"sans-serif" }}>Loading…</div>;
    if (!order)  return <div style={{ textAlign:"center",padding:80,color:"#fc8181",fontFamily:"sans-serif" }}>Order not found.</div>;

    const currentStep = STEPS.indexOf(order.status || "pending");
    // order_items is the correct field from schema
    const items = order.items || order.order_items || [];
    const total  = parseFloat(order.total_amount || order.total || 0);
    const subtotal = parseFloat(order.subtotal || 0);
    const shipping = parseFloat(order.shipping_fee || 0);
    const discount = parseFloat(order.discount_amount || 0);

    return (
        <div style={{ maxWidth:800,margin:"0 auto",padding:"40px 24px",fontFamily:"sans-serif" }}>
            <Link to="/shop/my-orders" style={{ color:"#718096",fontSize:13,textDecoration:"none",display:"inline-flex",alignItems:"center",gap:4,marginBottom:24 }}>
                ← Back to My Orders
            </Link>

            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12,marginBottom:8 }}>
                <h1 style={{ fontSize:24,fontWeight:900,color:"#1C2233",margin:0,fontFamily:"Georgia,serif" }}>{order.order_number||`Order #${order.id}`}</h1>
                <Badge status={order.status||"pending"}/>
            </div>
            <p style={{ color:"#a0aec0",fontSize:13,marginBottom:28 }}>
                Placed on {order.order_date||order.created_at ? new Date(order.order_date||order.created_at).toLocaleString() : "—"}
            </p>

            {/* Progress tracker */}
            {order.status !== "cancelled" && (
                <div style={{ background:"white",borderRadius:12,padding:"20px 24px",marginBottom:20,boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                    <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",position:"relative" }}>
                        <div style={{ position:"absolute",top:"50%",left:0,right:0,height:3,background:"#e2e8f0",transform:"translateY(-50%)",zIndex:0 }}/>
                        <div style={{ position:"absolute",top:"50%",left:0,height:3,background:"linear-gradient(90deg,#F5C518,#F07A1A)",transform:"translateY(-50%)",zIndex:1,width:`${(currentStep/(STEPS.length-1))*100}%`,transition:"width .5s" }}/>
                        {STEPS.map((step,i)=>(
                            <div key={step} style={{ display:"flex",flexDirection:"column",alignItems:"center",position:"relative",zIndex:2 }}>
                                <div style={{ width:28,height:28,borderRadius:"50%",background:i<=currentStep?(i<currentStep?"#F07A1A":"#F5C518"):"white",border:i<=currentStep?"none":"2px solid #e2e8f0",display:"flex",alignItems:"center",justifyContent:"center",color:i<=currentStep?"white":"#a0aec0",fontWeight:800,fontSize:12 }}>
                                    {i<currentStep?"✓":i+1}
                                </div>
                                <div style={{ marginTop:6,fontSize:10,fontWeight:i<=currentStep?700:400,color:i<=currentStep?"#1C2233":"#a0aec0",textTransform:"capitalize" }}>{step}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Order items */}
            <div style={{ background:"white",borderRadius:12,padding:"20px 24px",boxShadow:"0 1px 8px rgba(0,0,0,.06)",marginBottom:16 }}>
                <h2 style={{ fontSize:15,fontWeight:700,color:"#1C2233",margin:"0 0 14px" }}>Items Ordered</h2>
                {items.length === 0 ? (
                    <p style={{ color:"#a0aec0",fontSize:13 }}>No items found.</p>
                ) : (
                    <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
                        <thead>
                            <tr style={{ borderBottom:"2px solid #f7fafc" }}>
                                <th style={{ textAlign:"left",padding:"6px 0",color:"#718096",fontWeight:600,fontSize:12 }}>Book</th>
                                <th style={{ textAlign:"center",padding:"6px 0",color:"#718096",fontWeight:600,fontSize:12 }}>Qty</th>
                                <th style={{ textAlign:"right",padding:"6px 0",color:"#718096",fontWeight:600,fontSize:12 }}>Unit Price</th>
                                <th style={{ textAlign:"right",padding:"6px 0",color:"#718096",fontWeight:600,fontSize:12 }}>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item,i)=>(
                                <tr key={i} style={{ borderBottom:"1px solid #f7fafc" }}>
                                    <td style={{ padding:"10px 0",fontFamily:"Georgia,serif",fontWeight:600,color:"#1C2233" }}>{item.book?.title||`Book #${item.book_id}`}</td>
                                    <td style={{ padding:"10px 0",textAlign:"center",color:"#718096" }}>×{item.quantity}</td>
                                    <td style={{ padding:"10px 0",textAlign:"right",color:"#4a5568" }}>${parseFloat(item.price||0).toFixed(2)}</td>
                                    <td style={{ padding:"10px 0",textAlign:"right",fontWeight:700,color:"#F07A1A" }}>${parseFloat(item.subtotal||item.price*item.quantity||0).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Totals */}
            <div style={{ background:"white",borderRadius:12,padding:"20px 24px",boxShadow:"0 1px 8px rgba(0,0,0,.06)",marginBottom:16 }}>
                <h2 style={{ fontSize:15,fontWeight:700,color:"#1C2233",margin:"0 0 12px" }}>Order Summary</h2>
                {subtotal>0 && <Row label="Subtotal"      value={`$${subtotal.toFixed(2)}`}/>}
                {shipping>0 && <Row label="Shipping Fee"  value={`$${shipping.toFixed(2)}`}/>}
                {discount>0 && <Row label="Discount"      value={`-$${discount.toFixed(2)}`}/>}
                <div style={{ display:"flex",justifyContent:"space-between",padding:"12px 0 0",fontSize:17,fontWeight:900,color:"#1C2233",borderTop:"2px solid #f7fafc",marginTop:4 }}>
                    <span>Total</span>
                    <span style={{ color:"#F07A1A" }}>${total.toFixed(2)}</span>
                </div>
                <div style={{ marginTop:8,display:"flex",gap:16,fontSize:12 }}>
                    <span style={{ color:order.payment_status==='paid'?"#48bb78":"#fc8181",fontWeight:600,background:order.payment_status==='paid'?"#f0fff4":"#fff5f5",padding:"3px 10px",borderRadius:10 }}>
                        Payment: {order.payment_status||"unpaid"}
                    </span>
                    {order.payment_method && <span style={{ color:"#718096" }}>via {order.payment_method}</span>}
                </div>
            </div>

            {/* Shipping address / notes */}
            {(order.address || order.phone || order.notes) && (
                <div style={{ background:"white",borderRadius:12,padding:"20px 24px",boxShadow:"0 1px 8px rgba(0,0,0,.06)" }}>
                    <h2 style={{ fontSize:15,fontWeight:700,color:"#1C2233",margin:"0 0 12px" }}>Delivery Info</h2>
                    {order.address && <Row label="Address" value={order.address}/>}
                    {order.phone   && <Row label="Phone"   value={order.phone}/>}
                    {order.notes   && <Row label="Notes"   value={order.notes}/>}
                </div>
            )}
        </div>
    );
}

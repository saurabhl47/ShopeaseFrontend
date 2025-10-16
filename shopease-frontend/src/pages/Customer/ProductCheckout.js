import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import http from "../../api/http";

export default function ProductCheckout() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const productId = searchParams.get("productId");
  const token = useMemo(() => localStorage.getItem("token") || "", []);

  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [quantity, setQuantity] = useState(1);

  const [price, setPrice] = useState(0);
  const [productName, setProductName] = useState("");
  const [stock, setStock] = useState(0);

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!productId) {
      alert("No product selected");
      navigate("/home/customer", { replace: true });
      return;
    }
    (async () => {
      try {
        const { data: prod } = await http.get(`/api/products/${productId}`);
        setPrice(Number(prod?.price || 0));
        setProductName(prod?.name || "");
        setStock(Number(prod?.stock ?? 0));
      } catch (e) {
        setMsg(e?.message || "Failed to load product");
      }
    })();
  }, [productId, navigate]);

  const total = (Number(price) * Number(quantity || 0)).toFixed(2);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || !mobile.trim() || !address.trim()) {
      setMsg("All fields are required");
      return;
    }
    if (!productId) {
      setMsg("No product selected");
      return;
    }
    if (quantity <= 0) {
      setMsg("Quantity must be at least 1");
      return;
    }
    if (stock > 0 && quantity > stock) {
      setMsg(`Only ${stock} in stock`);
      return;
    }

    setLoading(true);
    setMsg("");
    try {
      await http.post("/api/orders/place", {
        productId: Number(productId),
        quantity: Number(quantity),
        customerName,
        mobile,
        address,
        paymentMethod,
      });
      alert("Order Placed Successfully");
      navigate("/home/customer", { replace: true });
    } catch (e) {
      setMsg(e?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f6f7fb", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ maxWidth: 520, width: "100%", background: "#fff", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.1)", padding: 32 }}>
        <h2 style={{ marginBottom: 6 }}>Checkout</h2>
        {productName && (
          <div style={{ marginBottom: 12, color: "#334155" }}>
            Product: <b>{productName}</b> • Price: ₹ {Number(price).toFixed(2)} • In stock: {stock}
          </div>
        )}
        {msg && <div style={{ marginBottom: 12, color: "#b00020" }}>{msg}</div>}
        <form onSubmit={handlePlaceOrder}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", marginBottom: 4, fontWeight: 600 }}>Your Name</label>
            <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} style={{ width: "100%", padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8 }} required />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", marginBottom: 4, fontWeight: 600 }}>Your Mobile Number</label>
            <input type="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} style={{ width: "100%", padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8 }} required />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", marginBottom: 4, fontWeight: 600 }}>Your Address</label>
            <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={3} style={{ width: "100%", padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8 }} required />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            <div>
              <label style={{ display: "block", marginBottom: 4, fontWeight: 600 }}>Quantity</label>
              <input type="number" min={1} max={stock > 0 ? stock : undefined} value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))} style={{ width: "100%", padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8 }} />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 4, fontWeight: 600 }}>Total</label>
              <div style={{ width: "100%", padding: "10px 12px", border: "1px dashed #d1d5db", borderRadius: 8, background: "#f8fafc" }}>₹ {total}</div>
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Payment Method</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input type="radio" name="paymentMethod" value="NET_BANKING" checked={paymentMethod === "NET_BANKING"} onChange={(e) => setPaymentMethod(e.target.value)} />
                Net Banking
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input type="radio" name="paymentMethod" value="QR" checked={paymentMethod === "QR"} onChange={(e) => setPaymentMethod(e.target.value)} />
                Through QR code
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input type="radio" name="paymentMethod" value="UPI" checked={paymentMethod === "UPI"} onChange={(e) => setPaymentMethod(e.target.value)} />
                UPI Payment
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input type="radio" name="paymentMethod" value="COD" checked={paymentMethod === "COD"} onChange={(e) => setPaymentMethod(e.target.value)} />
                Cash on Delivery
              </label>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: "100%" }}>
            {loading ? "Placing Order..." : "Place Order"}
          </button>
        </form>
      </div>
    </div>
  );
}

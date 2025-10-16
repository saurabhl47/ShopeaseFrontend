import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import http from "../../api/http";

export default function MyOrders() {
  const navigate = useNavigate();
  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const onLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } finally {
      navigate("/auth/login", { replace: true });
    }
  };

  const flash = (t) => {
    setMsg(t);
    setTimeout(() => setMsg(""), 2000);
  };

  const loadOrders = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const { data } = await http.get("/api/orders/my");
      setOrders(Array.isArray(data) ? data : []);
    } catch (e) {
      setOrders([]);
      flash(e.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const statusColor = (status) => {
    switch ((status || "").toUpperCase()) {
      case "PLACED":
        return "#dbeafe";
      case "ACCEPTED":
        return "#bbf7d0";
      case "REJECTED":
        return "#fecaca";
      case "SHIPPED":
        return "#fef9c3";
      case "OUT FOR DELIVERY":
        return "#e0e7ff";
      case "DELIVERED":
        return "#bbf7d0";
      default:
        return "#f1f5f9";
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f6f7fb" }}>
      <main style={{ maxWidth: 1200, margin: "14px auto", padding: "0 16px 24px" }}>
        <div style={{ background: "#fff", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2>My Orders</h2>
            {msg && <span style={{ color: "#0f766e" }}>{msg}</span>}
          </div>

          {loading ? (
            <div>Loading…</div>
          ) : orders.length === 0 ? (
            <div>No orders yet</div>
          ) : (
            <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
              {orders.map((o) => (
                <div key={o.id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>Order #{o.id}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>
                        {o.customerName} • {o.mobile} • {o.address}
                      </div>
                    </div>
                    <div>
                      <span
                        style={{
                          padding: "4px 8px",
                          background: statusColor(o.status),
                          borderRadius: 8,
                          fontSize: 12,
                          color: "#111827",
                        }}
                      >
                        {o.status}
                      </span>
                    </div>
                  </div>

                  <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    {o.products?.map((p) => (
                      <div key={p.id} style={{ padding: 8, border: "1px solid #e5e7eb", borderRadius: 8 }}>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>{p.category?.name || "Uncategorized"}</div>
                        <div style={{ fontWeight: 700 }}>₹ {Number(p.price).toFixed(2)}</div>
                        <Link to={`/products/${p.id}`} style={{ marginTop: 4, display: "inline-block", color: "#2563eb", textDecoration: "underline" }}>
                          View Product
                        </Link>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: 8, fontWeight: 600 }}>Total: ₹ {Number(o.totalPrice || 0).toFixed(2)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

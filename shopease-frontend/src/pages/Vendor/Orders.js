import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:8080";

export default function VendorOrders() {
  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const location = useLocation();

  const flash = (t) => {
    setMsg(t);
    setTimeout(() => setMsg(""), 2000);
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/orders/vendor`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (e) {
      flash(e.message || "Failed to load orders");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      const res = await fetch(`${API_BASE}/api/orders/${orderId}/status/${encodeURIComponent(status)}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error(await res.text());
      flash(`Status set to ${status}`);
      await fetchOrders();
    } catch (e) {
      flash(e.message || "Failed to update");
    }
  };

  const pmBadgeColor = (pm) => {
    const v = String(pm || "").toUpperCase();
    if (v === "COD") return "#dcfce7";
    if (v === "NET_BANKING") return "#dbeafe";
    if (v === "UPI") return "#fef9c3";
    if (v === "QR") return "#fae8ff";
    return "#f1f5f9";
    };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <main style={{ flex: 1, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2>Orders</h2>
          {msg && <span style={{ color: "#0f766e" }}>{msg}</span>}
        </div>

        {loading ? (
          <div>Loading...</div>
        ) : orders.length === 0 ? (
          <div>No orders found</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
            {orders.map((o) => (
              <div key={o.id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>Order #{o.id}</div>
                    <div style={{ color: "#64748b", fontSize: 13 }}>
                      {o.customerName} • {o.mobile} • {o.address}
                    </div>
                    <div style={{ marginTop: 6, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                      <span style={{ padding: "3px 8px", borderRadius: 8, fontSize: 12, background: pmBadgeColor(o.paymentMethod), color: "#111827" }}>
                        Payment: {o.paymentMethod || "N/A"}
                      </span>
                      <span style={{ fontSize: 13, color: "#111827", fontWeight: 600 }}>
                        Total: ₹ {Number(o.totalPrice || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span style={{ padding: "4px 8px", background: "#eef2ff", borderRadius: 8, fontSize: 12 }}>
                      {o.status}
                    </span>
                  </div>
                </div>

                <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {o.products?.map((p) => (
                    <div key={p.id} style={{ padding: 8, border: "1px solid #e5e7eb", borderRadius: 8 }}>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{p.category?.name || "Uncategorized"}</div>
                      <div style={{ fontWeight: 700 }}>₹ {Number(p.price).toFixed(2)}</div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn btn-outline" onClick={() => updateStatus(o.id, "ACCEPTED")}>
                    Accept
                  </button>
                  <button className="btn btn-outline" onClick={() => updateStatus(o.id, "REJECTED")}>
                    Reject
                  </button>
                  <button className="btn btn-primary" onClick={() => updateStatus(o.id, "SHIPPED")}>
                    Mark Shipped
                  </button>
                  <button className="btn btn-primary" onClick={() => updateStatus(o.id, "OUT FOR DELIVERY")}>
                    Out for Delivery
                  </button>
                  <button className="btn btn-primary" onClick={() => updateStatus(o.id, "DELIVERED")}>
                    Mark Delivered
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

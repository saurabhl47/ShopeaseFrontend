import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import http from "../../api/http";

export default function MyCart() {
  const navigate = useNavigate();
  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const flash = (t) => {
    setMsg(t);
    setTimeout(() => setMsg(""), 2000);
  };

  const loadCart = async () => {
    if (!token) {
      navigate("/auth/login", { replace: true });
      return;
    }
    setLoading(true);
    try {
      const { data } = await http.get("/api/cart");
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setItems([]);
      flash(e.message || "Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
    // eslint-disable-next-line
  }, []);

  const updateQty = async (itemId, quantity) => {
    try {
      await http.put(`/api/cart/${itemId}`, { quantity });
      await loadCart();
      flash("Quantity updated");
    } catch (e) {
      flash(e.message || "Failed to update quantity");
    }
  };

  const removeItem = async (itemId) => {
    try {
      await http.delete(`/api/cart/${itemId}`);
      await loadCart();
      flash("Removed from cart");
    } catch (e) {
      flash(e.message || "Failed to remove item");
    }
  };

  const clearCart = async () => {
  try {
    // Try explicit clear endpoint first
    try {
      await http.delete("/api/cart/clear");
    } catch {
      // Fallback: some backends require DELETE with content-type/body
      await http.delete("/api/cart", {
        headers: { "Content-Type": "application/json" },
        data: {}, // axios sends body on DELETE via `data`
      });
    }
    await loadCart();
    flash("Cart cleared");
  } catch (e) {
    flash(e?.message || "Failed to clear cart");
  }
};


  const subtotal = items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 0), 0);
  const formattedSubtotal = subtotal.toFixed(2);

  const proceedToCheckout = () => {
    if (!items.length) {
      flash("Cart is empty");
      return;
    }
    const first = items[0];
    navigate(`/checkout?productId=${first.productId}`);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f6f7fb" }}>
      <main style={{ maxWidth: 1000, margin: "20px auto", padding: "0 16px 24px" }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 10 }}>
          <h2 style={{ margin: 0 }}>My Cart</h2>
          {msg && <span style={{ color: msg.includes("Failed") ? "#b00020" : "#106c2c" }}>{msg}</span>}
        </div>

        {loading ? (
          <div>Loading...</div>
        ) : items.length === 0 ? (
          <div style={{ background: "#fff", padding: 16, borderRadius: 12, border: "1px solid #eee" }}>
            Cart is empty. Browse products to add items.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
            <div style={{ display: "grid", gap: 12 }}>
              {items.map((it) => (
                <div key={it.id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ minWidth: 220 }}>
                      <div style={{ fontWeight: 700 }}>{it.name}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{it.category || "Uncategorized"}</div>
                      <div style={{ marginTop: 4, fontWeight: 600 }}>₹ {Number(it.price || 0).toFixed(2)}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button className="btn btn-outline" onClick={() => updateQty(it.id, Math.max(1, (it.quantity || 1) - 1))}>
                        -
                      </button>
                      <input
                        type="number"
                        min={1}
                        value={it.quantity || 1}
                        onChange={(e) => {
                          const val = Math.max(1, Number(e.target.value));
                          updateQty(it.id, val);
                        }}
                        style={{ width: 64, textAlign: "center", padding: "6px 8px", border: "1px solid #d1d5db", borderRadius: 8 }}
                      />
                      <button className="btn btn-outline" onClick={() => updateQty(it.id, (it.quantity || 1) + 1)}>
                        +
                      </button>
                    </div>
                    <div style={{ fontWeight: 700 }}>₹ {(Number(it.price || 0) * Number(it.quantity || 0)).toFixed(2)}</div>
                    <div>
                      <button className="btn btn-danger" onClick={() => removeItem(it.id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 16, height: "fit-content" }}>
              <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 10 }}>Order Summary</div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span>Items</span>
                <span>{items.length}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span>Subtotal</span>
                <span>₹ {formattedSubtotal}</span>
              </div>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 12 }}>Taxes and shipping calculated at checkout.</div>
              <button className="btn btn-primary" style={{ width: "100%", marginBottom: 8 }} onClick={proceedToCheckout}>
                Checkout
              </button>
              <button className="btn btn-outline" style={{ width: "100%" }} onClick={clearCart}>
                Clear Cart
              </button>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

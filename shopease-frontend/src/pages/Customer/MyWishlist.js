import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import http from "../../api/http";

export default function MyWishlist() {
  const navigate = useNavigate();
  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");
  const [categories, setCategories] = useState([]);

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

  // Load categories for the rotator
  useEffect(() => {
    (async () => {
      try {
        const { data } = await http.get("/api/categories");
        setCategories(Array.isArray(data) ? data : []);
      } catch {
        setCategories([]);
      }
    })();
  }, []);

  // fetch one product by id
  const fetchProduct = async (id) => {
    try {
      const { data } = await http.get(`/api/products/${id}`);
      return data || null;
    } catch {
      return null;
    }
  };

  // load wishlist rows, then enrich to full products
  const loadWishlist = async () => {
    if (!token) return;
    try {
      const { data: rows } = await http.get("/api/wishlist"); // rows contain { id, user, product: { id } }
      const productIds = Array.isArray(rows) ? rows.map((r) => r?.product?.id).filter(Boolean) : [];

      const full = await Promise.all(productIds.map(fetchProduct));
      const normalized =
        (full || [])
          .filter(Boolean)
          .map((p) => ({
            id: p.id,
            name: p.name ?? "Product",
            price: p.price ?? 0,
            stock: p.stock ?? 0,
            company: p.company ?? "Brand",
            category: p.category,
          }));

      setItems(normalized);
    } catch (e) {
      setItems([]);
      flash(e.message || "Failed to load wishlist");
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []); // fire GET on mount

  const removeWish = async (productId) => {
    try {
      await http.delete(`/api/wishlist/${productId}`);
      await loadWishlist();
      flash("Removed from wishlist");
    } catch (e) {
      flash(e.message || "Failed to remove");
    }
  };

  const orderNow = async (product) => {
    try {
      await http.post("/api/orders", { productId: product.id, quantity: 1 });
      flash("Order placed");
    } catch (e) {
      flash(e.message || "Order failed");
    }
  };

  const selectCategory = (name) => {
    if (name) {
      navigate(`/home/customer?category=${encodeURIComponent(name)}`);
    } else {
      navigate("/home/customer");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f6f7fb" }}>
      {/* Main content */}
      <main style={{ maxWidth: 1200, margin: "14px auto", padding: "0 16px 24px" }}>
        <div style={{ background: "#fff", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2>My Wishlist</h2>
            {msg && <span style={{ color: "#0f766e" }}>{msg}</span>}
          </div>

          {items.length === 0 ? (
            <div>No wishlist items</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16, marginTop: 12 }}>
              {items.map((p) => {
                const id = p.id;
                return (
                  <div key={id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: 12 }}>
                    <div style={{ height: 120, background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ color: "#94a3b8" }}>{p.company || "Brand"}</span>
                    </div>
                    <div style={{ marginTop: 8, fontWeight: 600 }}>{p.name || "Product"}</div>
                    <div style={{ color: "#64748b", fontSize: 12 }}>{p.category?.name || "Uncategorized"}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
                      <div style={{ fontWeight: 700 }}>₹ {Number(p.price || 0).toFixed(2)}</div>
                      <div style={{ fontSize: 12, color: "#22c55e", background: "#ecfdf5", padding: "2px 6px", borderRadius: 6 }}>
                        In stock: {p.stock ?? 0}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                      <button className="btn btn-outline" onClick={() => navigate(`/products/${id}`)}>
                        View
                      </button>
                      <button className="btn btn-primary" onClick={() => orderNow(p)} disabled={(p.stock ?? 0) <= 0}>
                        Order
                      </button>
                      <button className="btn btn-ghost" onClick={() => removeWish(id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

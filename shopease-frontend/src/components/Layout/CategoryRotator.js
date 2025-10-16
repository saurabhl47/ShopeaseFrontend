// File: src/pages/Vendor/Categories.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import http from "../../api/http";

export default function Categories() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category") || "";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const token = useMemo(() => localStorage.getItem("token") || "", []);

  const flash = (t) => {
    setMsg(t);
    setTimeout(() => setMsg(""), 1800);
  };

  // Load products (supports All + specific category)
  const loadProducts = async (category) => {
    setLoading(true);
    try {
      const isAll = !category || category.toLowerCase() === "all";
      const url = isAll ? "/api/products" : `/api/products/by-category/${encodeURIComponent(category)}`;
      const { data } = await http.get(url);
      const list = Array.isArray(data) ? data : Array.isArray(data?.content) ? data.content : [];
      setProducts(list);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts(selectedCategory);
  }, [selectedCategory]);

  // Add to cart
  const addToCart = async (p) => {
    try {
      if (!token) {
        navigate("/auth/login");
        return;
      }
      await http.post("/api/cart", { productId: p.id, quantity: 1 });
      flash("Added to cart");
    } catch (e) {
      flash(e?.message || "Failed to add to cart");
    }
  };

  // Order now -> go to checkout for that product
  const orderNow = (p) => {
    if (!token) {
      navigate("/auth/login");
      return;
    }
    if (!p.active || Number(p.stock ?? 0) <= 0) {
      flash("Out of stock");
      return;
    }
    navigate(`/checkout?productId=${p.id}`);
  };

  return (
    <div>
      <main style={{ maxWidth: 1200, margin: "24px auto", padding: "0 16px" }}>
        <div style={{ background: "#fff", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <h2>{selectedCategory ? `Products: ${selectedCategory}` : "All Products"}</h2>
            {msg && <span style={{ color: "#106c2c" }}>{msg}</span>}
          </div>

          {loading ? (
            <div>Loading products...</div>
          ) : products.length === 0 ? (
            <div>No products found</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16, marginTop: 16 }}>
              {products.map((p) => {
                const stock = Number(p.stock ?? 0);
                const disabled = !p.active || stock <= 0;
                return (
                  <div
                    key={p.id}
                    style={{
                      background: "#fff",
                      borderRadius: 12,
                      boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                      overflow: "hidden",
                      border: "1px solid #eee",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div
                      style={{
                        background: "#f8fafc",
                        height: 140,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        position: "relative",
                      }}
                    >
                      <span style={{ color: "#94a3b8" }}>{p.company || "Brand"}</span>
                    </div>

                    <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={{ fontWeight: 600, lineHeight: 1.2 }} title={p.name}>
                        {p.name?.length > 42 ? p.name.slice(0, 42) + "…" : p.name}
                      </div>
                      <div style={{ color: "#64748b", fontSize: 13 }}>{p.category?.name || "Uncategorized"}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                        <div style={{ fontWeight: 700 }}>₹ {Number(p.price).toFixed(2)}</div>
                        <div
                          style={{
                            fontSize: 12,
                            color: stock <= 0 ? "#b91c1c" : "#22c55e",
                            background: stock <= 0 ? "#fee2e2" : "#ecfdf5",
                            padding: "2px 6px",
                            borderRadius: 6,
                          }}
                        >
                          {stock <= 0 ? "Out of stock" : `In stock: ${stock}`}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                        <button className="btn btn-primary" onClick={() => navigate(`/products/${p.id}`)}>
                          View
                        </button>
                        <button className="btn btn-outline" onClick={() => orderNow(p)} disabled={disabled} title={disabled ? "Out of stock" : "Order now"}>
                          Order
                        </button>
                        <button className="btn btn-secondary" onClick={() => addToCart(p)} disabled={stock <= 0} title={stock <= 0 ? "Out of stock" : "Add to cart"}>
                          Add to Cart
                        </button>
                      </div>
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

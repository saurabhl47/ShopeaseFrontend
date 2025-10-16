import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import http from "../../api/http";

const extractProductId = (row) => {
  if (!row) return undefined;
  if (row.product && (row.product.id || row.product.productId)) return row.product.id ?? row.product.productId;
  return row.productId ?? row.id;
};

export default function HomeCustomer() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category") || "";
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [wishlist, setWishlist] = useState(new Set());
  const [msg, setMsg] = useState("");

  const token = useMemo(() => localStorage.getItem("token") || "", []);

  const onLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } finally {
      navigate("/auth/login", { replace: true });
    }
  };

  const flash = (text) => {
    setMsg(text);
    setTimeout(() => setMsg(""), 2000);
  };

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

  const loadProducts = async (categoryName) => {
    setLoading(true);
    try {
      const url = categoryName
        ? `/api/products/by-category/${encodeURIComponent(categoryName)}`
        : `/api/products`;

      const { data: raw } = await http.get(url);

      let list = [];
      if (Array.isArray(raw)) list = raw;
      else if (raw && Array.isArray(raw.content)) list = raw.content;
      else if (raw && Array.isArray(raw.data)) list = raw.data;
      else if (raw && typeof raw === "object") {
        const maybe = Object.values(raw).find((v) => Array.isArray(v));
        list = Array.isArray(maybe) ? maybe : [];
      }

      list = list
        .filter((p) => p && (p.id || p.productId || p.name))
        .map((p) => ({ ...p, id: p.id ?? p.productId }));

      setProducts(list);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const loadWishlist = async () => {
    if (!token) return;
    try {
      const { data: arr } = await http.get("/api/wishlist");
      const ids = new Set((arr || []).map(extractProductId).filter(Boolean));
      setWishlist(ids);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    loadProducts(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    loadWishlist();
  }, [token]);

  const selectCategory = (name) => {
    if (!name) {
      searchParams.delete("category");
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: name }, { replace: true });
    }
  };

  const toggleWish = async (product) => {
    const id = product.id;
    const isFav = wishlist.has(id);

    const next = new Set(wishlist);
    if (isFav) next.delete(id);
    else next.add(id);
    setWishlist(next);

    try {
      if (!token) throw new Error("Login required");
      const url = `/api/wishlist${isFav ? `/${id}` : ""}`;
      if (isFav) await http.delete(url);
      else await http.post(url, { productId: id });
      await loadWishlist();
      flash(isFav ? "Removed from wishlist" : "Added to wishlist");
    } catch (e) {
      await loadWishlist();
      flash(e.message || "Wishlist failed");
    }
  };

  const placeOrder = (product) => {
    if (!token) {
      flash("Login required");
      return;
    }
    navigate(`/checkout?productId=${product.id}`);
  };

  const addToCart = async (product) => {
    try {
      if (!token) {
        flash("Login required");
        return;
      }
      await http.post("/api/cart", { productId: product.id, quantity: 1 });
      flash("Added to cart");
    } catch (e) {
      flash(e.message || "Failed to add to cart");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f6f7fb" }}>
      <main style={{ maxWidth: 1200, margin: "14px auto", padding: "0 16px 24px" }}>
        <div style={{ background: "#fff", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <h2 style={{ margin: 0 }}>Customer Dashboard</h2>
            <button className="btn btn-outline" onClick={() => navigate("/cart")}>
              My Cart
            </button>
          </div>

          {msg && (
            <div style={{ margin: "8px 0", color: msg.includes("failed") || msg.includes("Failed") ? "#b00020" : "#106c2c" }}>
              {msg}
            </div>
          )}
          <p>Discover products from all vendors, filter by category, and jump into details.</p>

          <div style={{ marginTop: 16 }}>
            {loading ? (
              <div>Loading products...</div>
            ) : products.length === 0 ? (
              <div>No products found</div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
                {products.map((p) => {
                  const wished = wishlist.has(p.id);
                  const stock = Number(p.stock ?? 0);
                  const stockText = stock <= 0 ? "Out of stock" : stock < 20 ? `Hurry: only ${stock} left` : `In stock: ${stock}`;
                  const stockColor = stock <= 0 ? "#b91c1c" : stock < 20 ? "#92400e" : "#22c55e";
                  const stockBg = stock <= 0 ? "#fee2e2" : stock < 20 ? "#fef3c7" : "#ecfdf5";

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
                      <div style={{ background: "#f8fafc", height: 140, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                        <span style={{ color: "#94a3b8" }}>{p.company || "Brand"}</span>
                        <button
                          onClick={() => toggleWish(p)}
                          title={wished ? "Remove from wishlist" : "Add to wishlist"}
                          style={{ position: "absolute", top: 8, right: 8, background: "transparent", border: "none", cursor: "pointer", fontSize: 20, lineHeight: 1 }}
                        >
                          {wished ? "❤️" : "🤍"}
                        </button>
                      </div>

                      <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 6 }}>
                        <div style={{ fontWeight: 600, lineHeight: 1.2 }} title={p.name}>
                          {p.name?.length > 42 ? p.name.slice(0, 42) + "…" : p.name}
                        </div>
                        <div style={{ color: "#000000ff", fontSize: 13 }}>{p.category?.name || "Uncategorized"}</div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                          <div style={{ fontWeight: 700 }}>₹ {Number(p.price).toFixed(2)}</div>
                          <div style={{ fontSize: 12, color: stockColor, background: stockBg, padding: "2px 6px", borderRadius: 6 }}>{stockText}</div>
                        </div>
                        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                          <button onClick={() => navigate(`/products/${p.id}`)} className="btn btn-primary">
                            View
                          </button>
                          <button className="btn btn-outline" onClick={() => placeOrder(p)} disabled={!p.active || stock <= 0}>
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
        </div>

        <section style={{ background: "#fff", marginTop: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", padding: 16 }}>
          <h3 style={{ margin: "0 0 10px", fontWeight: 700 }}>Our Happy Clients</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 12, background: "#fafafa" }}>
                <div style={{ fontWeight: 600 }}>Customer {i}</div>
                <div style={{ color: "#000000ff", fontSize: 13, marginTop: 6 }}>"Great products and quick delivery. Will shop again!"</div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

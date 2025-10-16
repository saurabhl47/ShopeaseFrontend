import React from "react";
import { Outlet, useNavigate } from "react-router-dom";

export default function VendorLayout() {
  const navigate = useNavigate();
  const onLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/auth/login", { replace: true });
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside
        style={{
          position: "sticky",
          top: 0,
          alignSelf: "flex-start",
          width: 64,
          transition: "width 200ms",
          overflow: "hidden",
          background: "#0f172a",
          color: "#fff",
          minHeight: "100vh"
        }}
        onMouseEnter={e => (e.currentTarget.style.width = "220px")}
        onMouseLeave={e => (e.currentTarget.style.width = "64px")}
      >
        <div style={{ padding: "16px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ fontWeight: 600 }}>Vendor</div>
        </div>
        <nav style={{ display: "flex", flexDirection: "column", gap: 8, padding: 8 }}>
          <button onClick={() => navigate("/vendor/products")} className="btn btn-ghost">📦 Manage Products</button>
          <button onClick={() => navigate("/vendor/categories")} className="btn btn-ghost">🗂️ Manage Categories</button>
          <button onClick={() => navigate("/vendor/orders")} className="btn btn-ghost">🧾 View Orders</button>
          <button onClick={() => navigate("/vendor/analytics")} className="btn btn-ghost">📈 Sales Analytics</button>
          <button onClick={() => navigate("/vendor/profile")} className="btn btn-ghost">👤 My Profile</button>
          <button onClick={onLogout} className="btn btn-ghost" style={{ marginTop: 16 }}>🔒 Logout</button>
        </nav>
      </aside>
      <main style={{ flex: 1, background: "#f6f7fb", padding: 24 }}>
        <Outlet />
      </main>
    </div>
  );
}

import React from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import CategoryRotator from "./Layout/CategoryRotator";

export default function CustomerLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const showRotator = location.pathname === "/categories"; // Show only on customer categories

  return (
    <div style={{ minHeight: "100vh", background: "#f6f7fb" }}>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: "#0f172a",
          color: "#fff",
          borderBottom: "1px solid rgba(255,255,255,0.08)"
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "10px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16
          }}
        >
          <div
            onClick={() => navigate("/home/customer")}
            style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
            title="Shopease"
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 6,
                background: "#2563eb",
                color: "#fff",
                display: "grid",
                placeItems: "center",
                fontWeight: 800
              }}
            >
              S
            </div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>Shopease</div>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-ghost" onClick={() => navigate("/home/customer")}>Home</button>
            <button className="btn btn-ghost" onClick={() => navigate("/categories")}>Categories</button>
            <button className="btn btn-ghost" onClick={() => navigate("/orders")}>My Orders</button>
            <button className="btn btn-ghost" onClick={() => navigate("/wishlist")}>My Wishlist</button>
            <button className="btn btn-ghost" onClick={() => navigate("/profile")}>Account</button>
            <button className="btn btn-ghost" onClick={() => navigate("/sell")}>Sell on Website</button>
            <button className="btn btn-ghost" onClick={() => navigate("/contact")}>Contact Us</button>
            <button className="btn btn-ghost" onClick={() => navigate("/about")}>About Us</button>
            <button
              className="btn btn-outline"
              onClick={() => {
                localStorage.clear();
                navigate("/auth/login", { replace: true });
              }}
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      {/* Category rotator only on customer categories page */}
      {showRotator && (
        <CategoryRotator
          selected={new URLSearchParams(location.search).get("category") || ""}
          onSelect={name =>
            navigate(
              name
                ? `/categories?category=${encodeURIComponent(name)}`
                : "/categories"
            )
          }
        />
      )}
      <main style={{ maxWidth: 1200, margin: "24px auto", padding: "0 16px" }}>
        <Outlet />
      </main>
    </div>
  );
}

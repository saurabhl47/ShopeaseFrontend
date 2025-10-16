import React, { useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";

export default function VendorProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const u = localStorage.getItem("user");
    if (!u) {
      navigate("/auth/login", { replace: true });
      return;
    }
    setUser(JSON.parse(u));
  }, [navigate]);

  if (!user) return null;

  const itemStyle = {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "10px 12px",
    borderRadius: 8,
    color: "#e2e8f0",
    textDecoration: "none",
    whiteSpace: "nowrap",
    transition: "background 150ms ease",
  };

  const labelStyle = {
    overflow: "hidden",
    textOverflow: "ellipsis",
  };

  const isActive = (path) => location.pathname === path;

  const row = (label, value) => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "160px 1fr",
        gap: 12,
        padding: "10px 0",
        borderBottom: "1px solid #eee",
      }}
    >
      <div style={{ color: "#64748b" }}>{label}</div>
      <div>{value || "-"}</div>
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>

      {/* Main content */}
      <main className="container" style={{ maxWidth: 720, padding: 24, flex: 1 }}>
        <h2>My Profile</h2>

        <div
          style={{
            marginTop: 16,
            background: "#fff",
            borderRadius: 12,
            padding: 16,
            boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
          }}
        >
          {row("Full name", user.name)}
          {row("Username", user.username)}
          {row("Email", user.email)}
          {row("Phone", user.phone)}
          {row("Address", user.address)}
          {row("Role", user.role)}
        </div>
      </main>
    </div>
  );
}

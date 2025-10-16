import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:8080";

export default function CustomerProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);

  // redirect if not logged in
  useEffect(() => {
    const u = localStorage.getItem("user");
    if (!u) {
      navigate("/auth/login", { replace: true });
      return;
    }
    setUser(JSON.parse(u));
  }, [navigate]);

  // load categories for rotator
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/categories`);
        const data = await res.json();
        setCategories(Array.isArray(data) ? data : []);
      } catch {
        setCategories([]);
      }
    })();
  }, []);

  if (!user) return null;

  const onLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } finally {
      navigate("/auth/login", { replace: true });
    }
  };

  const row = (label, value) => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "160px 1fr",
        gap: 12,
        padding: "10px 0",
        borderBottom: "1px solid #eee"
      }}
    >
      <div style={{ color: "#64748b" }}>{label}</div>
      <div>{value || "-"}</div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#f6f7fb" }}>
      {/* Profile content */}
      <main style={{ maxWidth: 720, margin: "24px auto", padding: "0 16px" }}>
        <div style={{ background: "#fff", borderRadius: 12, boxShadow: "0 1px 2px rgba(0,0,0,0.06)", padding: 24 }}>
          <h2>My Profile</h2>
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

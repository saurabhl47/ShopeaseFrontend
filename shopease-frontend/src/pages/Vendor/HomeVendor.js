import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function HomeVendor() {
  const navigate = useNavigate();
  const { logout } = useAuth?.() || { logout: () => {} };

  const onLogout = () => {
    try {
      if (logout) logout();
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } finally {
      navigate("/auth/login", { replace: true });
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>

      {/* Main content */}
      <main style={{ flex: 1, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2>Vendor Dashboard</h2>
        </div>
        <p>Manage products, categories, and orders for the electronics storefront.</p>

        {/* Removed store status section as requested */}
      </main>
    </div>
  );
}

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

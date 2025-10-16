import React from "react";
import { useNavigate } from "react-router-dom";

export default function SellOnWebsite() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: "100vh", background: "#f6f7fb" }}>
      <main style={{ maxWidth: 700, margin: "32px auto", padding: "0 18px" }}>
        <div style={{ background: "#fff", borderRadius: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.08)", padding: 30 }}>
          <h2>Sell on Shopease</h2>
          <p style={{ fontSize: 18 }}>
            Ready to grow your business online? Shopease lets vendors list and sell their products to customers across India, providing secure payments, streamlined order management, and powerful analytics.
          </p>
          <ul style={{ margin: "18px 0 24px 16px", fontSize: 16 }}>
            <li>List your products under multiple categories</li>
            <li>Manage inventory and pricing in real time</li>
            <li>Track orders, returns, and customer reviews</li>
            <li>Access financial analytics and sales statistics</li>
            <li>Enjoy secure payment options for faster payouts</li>
          </ul>
          <div style={{ marginBottom: 16, fontSize: 17, color: "#0f172a", background: "#e0e8f8", borderRadius: 8, padding: "18px 14px" }}>
            <b>To start selling on Shopease:</b><br />
            Please create a vendor account. Vendors get a professional dashboard and access to all seller features once their profile is verified.
          </div>
          <button
            className="btn btn-primary"
            style={{ marginTop: 8, fontSize: 17 }}
            onClick={() => navigate("/auth/register")}
          >
            Create Seller Account
          </button>
          <p style={{ marginTop: 10, fontSize: 15, color: "#64748b" }}>
            If you already have a vendor account, proceed to the <b>Vendor Login</b> to start listing and selling products.
          </p>
          <button
            className="btn btn-outline"
            style={{ marginTop: 10, fontSize: 15 }}
            onClick={() => navigate("/home/customer")}
          >
            Go to Home
          </button>
        </div>
      </main>
    </div>
  );
}

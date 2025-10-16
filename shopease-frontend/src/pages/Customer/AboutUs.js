// File: src/pages/Customer/AboutUs.js
import React from "react";

export default function AboutUs() {
  return (
    <div style={{ minHeight: "100vh", background: "#f6f7fb" }}>
      <main style={{ maxWidth: 820, margin: "32px auto", padding: "0 18px" }}>
        <div style={{
          background: "#fff",
          borderRadius: 12,
          boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
          padding: 32
        }}>
          <h2>About Shopease</h2>
          <p style={{ fontSize: 17, marginTop: 16 }}>
            Shopease is a modern e-commerce platform designed to bridge customers and local businesses across India.
            With features tailored for vendors and shoppers, we provide secure payments, fast delivery, and a seamless user experience.
          </p>
          <h3 style={{ marginTop: 24, fontWeight: 700 }}>Head Office Location</h3>
          <div style={{ marginBottom: 16, fontSize: 16 }}>
            Shopease Pvt. Ltd.<br />
            3rd Floor, Riverfront Tower,<br />
            Sector 21, Noida, Uttar Pradesh, India – 201301
          </div>
          <h3 style={{ marginTop: 18, fontWeight: 700 }}>Managing Director</h3>
          <div style={{ fontSize: 16 }}>
            <b>Saurabh Kumar</b><br />
            Founder & Managing Director<br />
            Email: saurabh.kumar@shopease.com
          </div>
        </div>
      </main>
    </div>
  );
}

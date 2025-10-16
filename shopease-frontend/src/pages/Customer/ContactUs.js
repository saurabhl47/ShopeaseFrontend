// File: src/pages/Customer/ContactUs.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ContactUs() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", message: "", phone: ""
  });

  const handleChange = e => {
    setForm(f => ({
      ...f,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = e => {
    e.preventDefault();
    alert("Thanks for Contacting Us, We Will Get Back to You");
    navigate("/home/customer");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f6f7fb" }}>
      <main style={{
        maxWidth: 820, margin: "32px auto",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 32, padding: "0 18px"
      }}>
        <div style={{
          display: "flex", gap: 30, justifyContent: "center", alignItems: "center"
        }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 42 }}>🟢</span>
            <div style={{ fontWeight: 700, fontSize: 15 }}>WhatsApp</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 42 }}>📞</span>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Call</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 42 }}>✉️</span>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Email</div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            width: "100%", background: "#fff", borderRadius: 12,
            boxShadow: "0 1px 3px rgba(0,0,0,0.08)", padding: 30, maxWidth: 500
          }}
        >
          <h2 style={{ marginBottom: 16 }}>Contact Us</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <input
              type="text"
              name="name"
              placeholder="Your Name"
              value={form.name}
              onChange={handleChange}
              required
              style={{ padding: 10, borderRadius: 7, border: "1px solid #ddd" }}
            />
            <input
              type="email"
              name="email"
              placeholder="Your Email"
              value={form.email}
              onChange={handleChange}
              required
              style={{ padding: 10, borderRadius: 7, border: "1px solid #ddd" }}
            />
            <input
              type="text"
              name="phone"
              placeholder="Your Phone Number"
              value={form.phone}
              onChange={handleChange}
              required
              style={{ padding: 10, borderRadius: 7, border: "1px solid #ddd" }}
            />
            <textarea
              name="message"
              placeholder="Your Message"
              value={form.message}
              onChange={handleChange}
              rows={4}
              required
              style={{ padding: 10, borderRadius: 7, border: "1px solid #ddd", resize: "vertical" }}
            />
            <button
              type="submit"
              className="btn btn-primary"
              style={{ fontSize: 16, marginTop: 8 }}
            >
              Send Message
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

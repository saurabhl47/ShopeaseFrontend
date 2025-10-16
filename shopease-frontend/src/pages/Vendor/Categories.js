import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import http from "../../api/http";

export default function Categories() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const token = localStorage.getItem("token") || "";
  const location = useLocation();

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await http.get("/api/categories");
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setMsg(e?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setMsg("");
    setLoading(true);
    try {
      await http.post("/api/categories", { name: trimmed });
      setName("");
      await load();
      setMsg("Category added");
    } catch (e) {
      setMsg(e?.message || "Failed to add category");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    setMsg("");
    setLoading(true);
    try {
      await http.delete(`/api/categories/${id}`);
      await load();
      setMsg("Category removed");
    } catch (e) {
      setMsg(e?.message || "Failed to remove category");
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Main content panel */}
      <main className="container" style={{ maxWidth: 720, padding: 24, flex: 1 }}>
        <h2>Manage Categories</h2>

        {msg && <div style={{ margin: "8px 0", color: /added|removed/.test(msg) ? "#106c2c" : "#b00020" }}>{msg}</div>}

        <form onSubmit={add} style={{ display: "flex", gap: 8, margin: "12px 0" }}>
          <input className="form-control" placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn btn-primary" disabled={loading}>
            {loading ? "Saving..." : "Add"}
          </button>
        </form>

        <div style={{ marginTop: 12 }}>
          {loading && items.length === 0 ? (
            <div>Loading...</div>
          ) : items.length === 0 ? (
            <div>No categories</div>
          ) : (
            <ul style={{ listStyle: "none", padding: 0 }}>
              {items.map((c) => (
                <li
                  key={c.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 0",
                    borderBottom: "1px solid #eee",
                  }}
                >
                  <div>{c.name}</div>
                  <button className="btn btn-outline" onClick={() => remove(c.id)} disabled={loading}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}

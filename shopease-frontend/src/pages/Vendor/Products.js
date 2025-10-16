import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import http from "../../api/http";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const location = useLocation();

  const emptyForm = { name: "", price: "", stock: "", description: "", company: "", categoryId: "" };
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [{ data: pData }, { data: cData }] = await Promise.all([http.get("/api/products"), http.get("/api/categories")]);
      setProducts(Array.isArray(pData) ? pData : Array.isArray(pData?.content) ? pData.content : []);
      setCategories(Array.isArray(cData) ? cData : []);
    } catch {
      setMsg("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const startEdit = (p) => {
    setEditId(p.id);
    setForm({
      name: p.name || "",
      price: String(p.price ?? ""),
      stock: String(p.stock ?? ""),
      description: p.description || "",
      company: p.company || "",
      categoryId: p.category?.id || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearForm = () => {
    setEditId(null);
    setForm(emptyForm);
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    try {
      const body = {
        name: form.name.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        description: form.description,
        company: form.company,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
      };

      const url = editId ? `/api/products/${editId}` : `/api/products`;
      const method = editId ? "put" : "post";

      await http[method](url, body);

      await load();
      clearForm();
      setMsg(editId ? "Product updated" : "Product created");
    } catch (e) {
      setMsg(e?.message || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (id, nextActive) => {
    setMsg("");
    setLoading(true);
    try {
      await http.put(`/api/products/${id}`, { active: nextActive });
      await load();
      setMsg(nextActive ? "Product activated" : "Product deactivated");
    } catch (e) {
      setMsg(e?.message || "Status update failed");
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
      {/* Main content */}
      <main style={{ flex: 1, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2>Manage Products</h2>
          <Link to="/home/vendor" className="btn btn-outline">
            Back to dashboard
          </Link>
        </div>

        {msg && <div style={{ margin: "8px 0", color: /updated|created|activated|deactivated/.test(msg) ? "#106c2c" : "#b00020" }}>{msg}</div>}

        <form onSubmit={submit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, margin: "16px 0" }}>
          <div className="form-group">
            <label>Name</label>
            <input name="name" className="form-control" value={form.name} onChange={onChange} required />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select name="categoryId" className="form-control" value={form.categoryId} onChange={onChange} required>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Price</label>
            <input name="price" type="number" min="0" step="0.01" className="form-control" value={form.price} onChange={onChange} required />
          </div>

          <div className="form-group">
            <label>Stock</label>
            <input name="stock" type="number" min="0" step="1" className="form-control" value={form.stock} onChange={onChange} required />
          </div>

          <div className="form-group" style={{ gridColumn: "1 / span 2" }}>
            <label>Company</label>
            <input name="company" className="form-control" value={form.company} onChange={onChange} />
          </div>

          <div className="form-group" style={{ gridColumn: "1 / span 2" }}>
            <label>Description</label>
            <textarea name="description" rows={3} className="form-control" value={form.description} onChange={onChange} />
          </div>

          <div style={{ gridColumn: "1 / span 2", display: "flex", gap: 8 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (editId ? "Updating..." : "Creating...") : editId ? "Update" : "Create"}
            </button>
            {editId && (
              <button type="button" className="btn btn-outline" onClick={clearForm} disabled={loading}>
                Cancel edit
              </button>
            )}
          </div>
        </form>

        <div style={{ marginTop: 12 }}>
          {loading && products.length === 0 ? (
            <div>Loading...</div>
          ) : products.length === 0 ? (
            <div>No products</div>
          ) : (
            <table className="table" style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th align="left">Name</th>
                  <th align="left">Category</th>
                  <th align="right">Price</th>
                  <th align="right">Stock</th>
                  <th align="left">Company</th>
                  <th align="left">Active</th>
                  <th align="left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={{ borderTop: "1px solid #eee" }}>
                    <td>{p.name}</td>
                    <td>{p.category?.name || "-"}</td>
                    <td align="right">₹ {Number(p.price).toFixed(2)}</td>
                    <td align="right">{p.stock}</td>
                    <td>{p.company || "-"}</td>
                    <td>{String(p.active)}</td>
                    <td>
                      <button className="btn btn-ghost" onClick={() => startEdit(p)} disabled={loading}>
                        Edit
                      </button>
                      {p.active ? (
                        <button className="btn btn-outline" onClick={() => toggleActive(p.id, false)} disabled={loading} style={{ marginLeft: 6 }}>
                          Deactivate
                        </button>
                      ) : (
                        <button className="btn btn-outline" onClick={() => toggleActive(p.id, true)} disabled={loading} style={{ marginLeft: 6 }}>
                          Activate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

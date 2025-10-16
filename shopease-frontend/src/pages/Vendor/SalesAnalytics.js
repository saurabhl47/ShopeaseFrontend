import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:8080";

export default function SalesAnalytics() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const location = useLocation();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/products`, {
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  // Derive category counts
  const categoryCounts = React.useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const name = p?.category?.name || "Uncategorized";
      map.set(name, (map.get(name) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [products]);

  // Derive active vs inactive
  const statusCounts = React.useMemo(() => {
    let active = 0, inactive = 0;
    for (const p of products) {
      if (p?.active) active++; else inactive++;
    }
    return { active, inactive };
  }, [products]);

  const palette = ["#2563eb","#16a34a","#dc2626","#f59e0b","#7c3aed","#059669","#db2777","#0ea5e9","#f97316","#14b8a6"];

  const catLabels = categoryCounts.map(([k]) => k);
  const catValues = categoryCounts.map(([, v]) => v);
  const catColors = catValues.map((_, i) => palette[i % palette.length]);

  const categoryPie = {
    labels: catLabels,
    datasets: [{
      label: "Products",
      data: catValues,
      backgroundColor: catColors,
      borderColor: "#fff",
      borderWidth: 2
    }]
  };

  const statusPie = {
    labels: ["Active", "Inactive"],
    datasets: [{
      label: "Count",
      data: [statusCounts.active, statusCounts.inactive],
      backgroundColor: ["#16a34a", "#dc2626"],
      borderColor: "#fff",
      borderWidth: 2
    }]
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
          <h2>Sales Analytics</h2>
        </div>
        <p style={{ marginTop: 4, color: "#475569" }}>
          Snapshot based on current product catalog.
        </p>

        {loading ? (
          <div style={{ marginTop: 16 }}>Loading...</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 }}>
            <div style={{ background: "#fff", borderRadius: 12, padding: 12, boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Products by Category</div>
              {catValues.length ? (
                <div style={{ height: 220 }}>
                  <Pie
                    data={categoryPie}
                    options={{
                      maintainAspectRatio: false,
                      plugins: { legend: { position: "bottom", labels: { boxWidth: 12 } } }
                    }}
                  />
                </div>
              ) : (
                <div style={{ color: "#64748b" }}>No category data</div>
              )}
            </div>

            <div style={{ background: "#fff", borderRadius: 12, padding: 12, boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Active vs Inactive</div>
              {(statusCounts.active + statusCounts.inactive) ? (
                <div style={{ height: 220 }}>
                  <Pie
                    data={statusPie}
                    options={{
                      maintainAspectRatio: false,
                      plugins: { legend: { position: "bottom", labels: { boxWidth: 12 } } }
                    }}
                  />
                </div>
              ) : (
                <div style={{ color: "#64748b" }}>No status data</div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

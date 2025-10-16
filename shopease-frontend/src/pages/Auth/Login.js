import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:8080";

// Inline palette + auth styles to avoid missing CSS file errors
const styles = `
:root{
  --bg:#0b1420; --panel:#0f1b2b; --panel-2:#132238;
  --text:#e6edf7; --muted:#a7b9cf; --accent:#f0b90b; --accent-2:#d9a70a;
  --danger:#e5484d; --success:#17b26a; --field:#0d1a2a; --ring:rgba(255, 199, 17, 0.67);
  --divider:rgba(255,255,255,0.06); --shadow:0 10px 30px rgba(173, 134, 7, 0.35);
}
html,body,#root{height:100%;}
.auth-shell{
  min-height:100vh;
  background: radial-gradient(1200px 700px at 20% -10%, #132238 0%, #0b1420 40%), #0b1420;
  color:var(--text); display:flex; align-items:center; justify-content:center; padding:32px 16px;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji","Segoe UI Emoji";
}
.card{
  width:100%; max-width:520px; background:linear-gradient(180deg, var(--panel) 1%, var(--panel-2) 100%);
  border:1px solid var(--divider); border-radius:16px; box-shadow:var(--shadow); overflow:hidden;
}
.card-head{padding:22px 24px; border-bottom:1px solid var(--divider); display:flex; align-items:center; justify-content:space-between; gap:12px;}
.brand{display:flex; align-items:center; gap:10px; font-weight:800; letter-spacing:.2px;}
.brand-badge{width:34px; height:34px; border-radius:8px; background:var(--accent); box-shadow:0 0 0 4px rgba(240,185,11,0.15); display:grid; place-items:center; color:red; font-weight:900;}
.card-body{padding:22px 24px 26px;}
.helper{color:var(--muted); font-size:13px; margin-top:4px;}
.form-row{margin-bottom:14px;}
label{display:block; font-size:13px; color:var(--muted); margin-bottom:6px;}
input{
  width:100%; background:var(--field); color:var(--text); border:1px solid var(--divider);
  border-radius:10px; padding:12px 12px; outline:none; transition:border-color .15s, box-shadow .15s, transform .02s;
}
input:focus{border-color:var(--accent); box-shadow:0 0 0 4px var(--ring);}
.actions{display:flex; align-items:center; gap:10px; margin-top:6px;}
.btn{appearance:none; border:none; border-radius:10px; padding:12px 16px; font-weight:700; letter-spacing:.2px; cursor:pointer; transition:transform .02s, filter .15s, background .15s;}
.btn:active{transform:translateY(1px);}
.btn-primary{background:linear-gradient(180deg, var(--accent) 0%, var(--accent-2) 100%); color:#111;}
.btn-outline{background:transparent; border:1px solid var(--accent); color:var(--text);}
.btn-primary:hover{filter:brightness(1.03);}
.btn-outline:hover{background:rgba(240,185,11,0.08);}
.msg-error{background:rgba(229,72,77,0.12); border:1px solid rgba(229,72,77,0.35); color:#ffd6d8; padding:10px 12px; border-radius:10px; margin-bottom:12px; font-size:14px;}
.small-link{color:var(--muted); font-size:13px; text-decoration:none;}
.small-link:hover{color:var(--text);}
.split{display:flex; align-items:center; justify-content:space-between; gap:12px;}
.note{font-size:12px; color:var(--muted); margin-top:8px;}
.footer-row{margin-top:10px; font-size:14px; color:var(--muted);}
.footer-row a{color:var(--accent); text-decoration:none;}
.footer-row a:hover{text-decoration:underline;}
`;

// Inject styles once
const ensureStyleTag = (() => {
  let done = false;
  return () => {
    if (done) return;
    const tag = document.createElement("style");
    tag.setAttribute("data-auth-styles", "true");
    tag.textContent = styles;
    document.head.appendChild(tag);
    done = true;
  };
})();

export default function Login() {
  ensureStyleTag();

  const navigate = useNavigate();
  const [form, setForm] = useState({ usernameOrEmail: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const parseJwt = (token) => {
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  };

  const normalizeRole = (raw) => {
    if (!raw) return "";
    let r = typeof raw === "string" ? raw : String(raw);
    if (r.startsWith("ROLE_")) r = r.slice(5);
    r = r.toUpperCase();
    if (r === "ADMIN") return "ADMIN";
    if (r.includes("ADMIN")) return "ADMIN";
    if (r.includes("VENDOR")) return "VENDOR";
    if (r.includes("CUSTOMER")) return "CUSTOMER";
    return r;
  };

  const resolveRole = (token, user, data) => {
    const roleFromUser = normalizeRole(user?.role || data?.role);
    if (roleFromUser === "VENDOR" || roleFromUser === "CUSTOMER") return roleFromUser;

    const payload = token ? parseJwt(token) : null;
    const auth = payload?.authorities || payload?.roles || payload?.scope;
    if (Array.isArray(auth)) {
      for (const a of auth) {
        const r = normalizeRole(a);
        if (r === "VENDOR" || r === "CUSTOMER") return r;
      }
    } else if (typeof auth === "string") {
      const r = normalizeRole(auth);
      if (r === "VENDOR" || r === "CUSTOMER") return r;
    }
    return "CUSTOMER";
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.usernameOrEmail,
          password: form.password
        }),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || "Login failed");
      }

      // Backend returns a flat LoginResponse: { token, username, name, email, role, phone, address }
      const data = await res.json();

      const token = data.token || data.accessToken || "";
      if (token) localStorage.setItem("token", token);

      const normalizedUser = {
        username: data.username ?? data.user?.username ?? "",
        name: data.name ?? data.user?.name ?? "",
        email: data.email ?? data.user?.email ?? "",
        role: data.role ?? data.user?.role ?? "",
        phone: data.phone ?? data.user?.phone ?? "",
        address: data.address ?? data.user?.address ?? ""
      };
      localStorage.setItem("user", JSON.stringify(normalizedUser));

      const role = resolveRole(token, normalizedUser, data);
      if (role === "ADMIN") navigate("/vendor/home", { replace: true });
      else if (role === "VENDOR") navigate("/vendor/home", { replace: true });
      else navigate("/home/customer", { replace: true });

    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="card">
        <div className="card-head">
          <div className="brand">
            <div className="brand-badge">S</div>
            <div>
              <div style={{ fontSize: 16, lineHeight: 1 }}>Shopease</div>
              <div className="helper">Welcome back, sign in to continue</div>
            </div>
          </div>
          <Link className="small-link" to="/auth/register">Create account</Link>
        </div>

        <div className="card-body">
          {error && <div className="msg-error">{error}</div>}

          <form onSubmit={submit}>
            <div className="form-row">
              <label>Username or Email</label>
              <input
                name="usernameOrEmail"
                value={form.usernameOrEmail}
                onChange={onChange}
                placeholder="john or john@example.com"
                autoComplete="username"
              />
            </div>

            <div className="form-row">
              <div className="split">
                <label style={{ marginBottom: 0 }}>Password</label>
                <Link className="small-link" to="/auth/forgot">Forgot?</Link>
              </div>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={onChange}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>

            <div className="actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Signing in..." : "Login"}
              </button>
            </div>

            <div className="note">
              By continuing, you agree to our Terms and acknowledge the Privacy Policy.
            </div>

            <div className="footer-row">
              New here? <Link to="/auth/register">Register</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

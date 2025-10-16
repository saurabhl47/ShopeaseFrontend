import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:8080";

// Reuse the same inline style injector used for Login
const styles = `
:root{
  --bg:#0b1420; --panel:#0f1b2b; --panel-2:#132238;
  --text:#e6edf7; --muted:#a7b9cf; --accent:#f0b90b; --accent-2:#d9a70a;
  --danger:#e5484d; --success:#17b26a; --field:#0d1a2a; --ring:rgba(240,185,11,0.35);
  --divider:rgba(255,255,255,0.06); --shadow:0 10px 30px rgba(0,0,0,0.35);
}
html,body,#root{height:100%;}
.auth-shell{
  min-height:100vh;
  background: radial-gradient(1200px 700px at 20% -10%, #132238 0%, #0b1420 40%), #0b1420;
  color:var(--text); display:flex; align-items:center; justify-content:center; padding:32px 16px;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji","Segoe UI Emoji";
}
.card{
  width:100%; max-width:560px; background:linear-gradient(180deg, var(--panel) 0%, var(--panel-2) 100%);
  border:1px solid var(--divider); border-radius:16px; box-shadow:var(--shadow); overflow:hidden;
}
.card-head{padding:22px 24px; border-bottom:1px solid var(--divider); display:flex; align-items:center; justify-content:space-between; gap:12px;}
.brand{display:flex; align-items:center; gap:10px; font-weight:800; letter-spacing:.2px;}
.brand-badge{width:34px; height:34px; border-radius:8px; background:var(--accent); box-shadow:0 0 0 4px rgba(240,185,11,0.15); display:grid; place-items:center; color:#1a1a1a; font-weight:900;}
.card-body{padding:22px 24px 26px;}
.helper{color:var(--muted); font-size:13px; margin-top:4px;}
.grid{display:grid; grid-template-columns: 1fr; gap:12px;}
@media (min-width: 720px){ .grid-2{ grid-template-columns:1fr 1fr; } }
label{display:block; font-size:13px; color:var(--muted); margin-bottom:6px;}
input, select, textarea{
  width:100%; background:var(--field); color:var(--text); border:1px solid var(--divider);
  border-radius:10px; padding:12px 12px; outline:none; transition:border-color .15s, box-shadow .15s, transform .02s;
}
input:focus, select:focus, textarea:focus{border-color:var(--accent); box-shadow:0 0 0 4px var(--ring);}
.actions{display:flex; align-items:center; gap:10px; margin-top:6px;}
.btn{appearance:none; border:none; border-radius:10px; padding:12px 16px; font-weight:700; letter-spacing:.2px; cursor:pointer; transition:transform .02s, filter .15s, background .15s;}
.btn:active{transform:translateY(1px);}
.btn-primary{background:linear-gradient(180deg, var(--accent) 0%, var(--accent-2) 100%); color:#111;}
.btn-outline{background:transparent; border:1px solid var(--accent); color:var(--text);}
.btn-primary:hover{filter:brightness(1.03);}
.btn-outline:hover{background:rgba(240,185,11,0.08);}
.msg-error{background:rgba(229,72,77,0.12); border:1px solid rgba(229,72,77,0.35); color:#ffd6d8; padding:10px 12px; border-radius:10px; margin-bottom:12px; font-size:14px;}
.msg-ok{background:rgba(23,178,106,0.12); border:1px solid rgba(23,178,106,0.35); color:#d2ffe8; padding:10px 12px; border-radius:10px; margin-bottom:12px; font-size:14px;}
.small-link{color:var(--muted); font-size:13px; text-decoration:none;}
.small-link:hover{color:var(--text);}
.footer-row{margin-top:10px; font-size:14px; color:var(--muted);}
.footer-row a{color:var(--accent); text-decoration:none;}
.footer-row a:hover{text-decoration:underline;}
.note{font-size:12px; color:var(--muted); margin-top:8px;}
`;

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

export default function Register() {
  ensureStyleTag();

  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    name: "",
    email: "",
    password: "",
    role: "CUSTOMER",
    phone: "",
    address: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const requiredIncomplete =
    !form.username || !form.name || !form.email || !form.password;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");

    if (requiredIncomplete) {
      setError("Username, Name, Email and Password are required");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || "Registration failed");
      }
      await res.json();
      setOk("Account created. Redirecting to login...");
      setTimeout(() => navigate("/auth/login"), 1200);
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="card" style={{ maxWidth: 640 }}>
        <div className="card-head">
          <div className="brand">
            <div className="brand-badge">S</div>
            <div>
              <div style={{ fontSize: 16, lineHeight: 1 }}>Shopease</div>
              <div className="helper">Create your account</div>
            </div>
          </div>
        </div>

        <div className="card-body">
          {error && <div className="msg-error">{error}</div>}
          {ok && <div className="msg-ok">{ok}</div>}

          <form onSubmit={submit}>
            <div className="grid grid-2">
              <div>
                <label>Username</label>
                <input
                  name="username"
                  value={form.username}
                  onChange={onChange}
                  placeholder="Enter username"
                  autoComplete="username"
                />
              </div>

              <div>
                <label>Full name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={onChange}
                  placeholder="Enter name"
                  autoComplete="name"
                />
              </div>

              <div>
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={onChange}
                  placeholder="Enter email"
                  autoComplete="email"
                />
              </div>

              <div>
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={onChange}
                  placeholder="Enter password"
                  autoComplete="new-password"
                />
              </div>

              <div>
                <label>Role</label>
                <select
                  name="role"
                  value={form.role}
                  onChange={onChange}
                >
                  <option value="CUSTOMER">Customer</option>
                  <option value="VENDOR">Vendor (Admin)</option>
                </select>
              </div>

              <div>
                <label>Phone</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={onChange}
                  placeholder="Enter phone"
                  autoComplete="tel"
                />
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label>Address</label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={onChange}
                  rows={3}
                  placeholder="Enter address"
                />
              </div>
            </div>

            <div className="actions" style={{ marginTop: 10 }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || requiredIncomplete}
              >
                {loading ? "Creating..." : "Register"}
              </button>
            </div>

            <div className="note">
              By creating an account, you agree to our Terms and acknowledge the Privacy Policy.
            </div>

            <div className="footer-row">
              Already have an account? <Link to="/auth/login">Login</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

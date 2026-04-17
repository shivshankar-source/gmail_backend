import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("token")) navigate("/");
  }, []);

  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required";
    else if (!/^[a-zA-Z0-9._%+-]+@email\.com$/.test(form.email))
      e.email = "Must be like user@email.com";
    if (!form.password) e.password = "Password is required";
    return e;
  };

  const handleLogin = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setApiError("");
    setLoading(true);
    try {
      const res = await API.post("/api/auth/login", form);
      const token = res.data.token || res.data.data?.token;
      localStorage.setItem("token", token);
      const userEmail = res.data.user?.email || res.data.data?.user?.email || form.email;
      localStorage.setItem("userEmail", userEmail);
      navigate("/");
    } catch (err) {
      setApiError(err.response?.data?.msg || err.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === "Enter") handleLogin(); };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <span style={{ color: "#4285f4" }}>G</span>
          <span style={{ color: "#ea4335" }}>m</span>
          <span style={{ color: "#fbbc04" }}>a</span>
          <span style={{ color: "#4285f4" }}>i</span>
          <span style={{ color: "#34a853" }}>l</span>
        </div>

        <h2 className="auth-title">Sign in</h2>
        <p className="auth-subtitle">to continue to Gmail Clone</p>

        <div className="auth-hint-box">
          ⚠️ Email must end with <strong>@email.com</strong> — e.g. <code>john@email.com</code>
        </div>

        {apiError && <div className="auth-error-box">{apiError}</div>}

        <div className="auth-input-group">
          <label>Email address</label>
          <input
            className={`auth-input ${errors.email ? "error" : ""}`}
            type="email"
            placeholder="user@email.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            onKeyDown={handleKey}
            autoFocus
          />
          {errors.email && <div className="field-error">{errors.email}</div>}
        </div>

        <div className="auth-input-group">
          <label>Password</label>
          <input
            className={`auth-input ${errors.password ? "error" : ""}`}
            type="password"
            placeholder="Enter password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            onKeyDown={handleKey}
          />
          {errors.password && <div className="field-error">{errors.password}</div>}
        </div>

        <button className="auth-btn" onClick={handleLogin} disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <div className="auth-switch">
          Don't have an account?{" "}
          <Link to="/register" className="auth-link">Create account</Link>
        </div>
      </div>
    </div>
  );
}

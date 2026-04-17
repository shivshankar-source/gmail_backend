import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

export default function Register() {
  const [form, setForm] = useState({ email: "", password: "", confirm: "" });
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
      e.email = "Must end with @email.com (e.g. user@email.com)";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Minimum 6 characters";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match";
    return e;
  };

  const handleRegister = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setApiError("");
    setLoading(true);
    try {
      await API.post("/api/auth/register", {
        email: form.email,
        password: form.password,
      });
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setApiError(err.response?.data?.msg || err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === "Enter") handleRegister(); };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span style={{ color: "#4285f4" }}>G</span>
          <span style={{ color: "#ea4335" }}>m</span>
          <span style={{ color: "#fbbc04" }}>a</span>
          <span style={{ color: "#4285f4" }}>i</span>
          <span style={{ color: "#34a853" }}>l</span>
        </div>

        <h2 className="auth-title">Create account</h2>
        <p className="auth-subtitle">Join Gmail Clone today</p>

        <div className="auth-hint-box">
          ⚠️ Email must end with <strong>@email.com</strong> — e.g. <code>user@email.com</code>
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
            placeholder="Min 6 characters"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            onKeyDown={handleKey}
          />
          {errors.password && <div className="field-error">{errors.password}</div>}
        </div>

        <div className="auth-input-group">
          <label>Confirm password</label>
          <input
            className={`auth-input ${errors.confirm ? "error" : ""}`}
            type="password"
            placeholder="Repeat password"
            value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            onKeyDown={handleKey}
          />
          {errors.confirm && <div className="field-error">{errors.confirm}</div>}
        </div>

        <button className="auth-btn" onClick={handleRegister} disabled={loading}>
          {loading ? "Creating account..." : "Create Account"}
        </button>

        <div className="auth-switch">
          Already have an account?{" "}
          <Link to="/login" className="auth-link">Sign in</Link>
        </div>
      </div>
    </div>
  );
}

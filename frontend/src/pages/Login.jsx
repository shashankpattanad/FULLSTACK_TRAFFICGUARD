import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, User, Shield } from "lucide-react";
import api, { saveAuth } from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login"); // "login" | "register"
  const [role, setRole] = useState("user"); // "user" | "admin"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        const res = await api.post("/auth/register", {
          name,
          email,
          password,
          phone,
        });
        saveAuth(res.data.user);
      } else {
        const res = await api.post("/auth/login", {
          email,
          password,
          role,
        });
        saveAuth(res.data.user);
      }
      navigate("/dashboard");
    } catch (err) {
      if (!err.response) {
        setError(
          "Cannot reach backend server (http://localhost:5000). Make sure backend is running."
        );
      } else {
        setError(err.response?.data?.message || "Authentication failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoRole) => {
    setMode("login");
    setRole(demoRole);
    setError("");
    if (demoRole === "admin") {
      setEmail("admin@example.com");
      setPassword("Admin@123");
    } else {
      setEmail("user@example.com");
      setPassword("User@123");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="brand-header">
          <ShieldCheck size={34} color="#167c52" />
          <h1>TrafficGuard</h1>
        </div>

        <p className="subtitle">Smart Traffic Fine Management System</p>

        <div className="tab-switch">
          <button
            type="button"
            className={mode === "login" ? "tab-btn active" : "tab-btn"}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={mode === "register" ? "tab-btn active" : "tab-btn"}
            onClick={() => {
              setMode("register");
              setRole("user");
              setError("");
            }}
          >
            Register Owner
          </button>
        </div>

        {mode === "login" && (
          <div className="role-selector">
            <button
              type="button"
              className={role === "user" ? "role-btn active" : "role-btn"}
              onClick={() => setRole("user")}
            >
              <User size={16} /> Vehicle Owner
            </button>
            <button
              type="button"
              className={role === "admin" ? "role-btn active" : "role-btn"}
              onClick={() => setRole("admin")}
            >
              <Shield size={16} /> Traffic Admin
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <>
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <label>Phone Number</label>
              <input
                type="text"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </>
          )}

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "register"
                ? "Create Account"
                : `Login as ${role === "admin" ? "Admin" : "Owner"}`}
          </button>
        </form>

        <div className="demo-details">
          <p>
            <strong>Demo Accounts (after running backend seed)</strong>
          </p>
          <div className="demo-actions">
            <button
              type="button"
              className="btn-outline"
              onClick={() => fillDemo("user")}
            >
              Fill Owner Demo
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => fillDemo("admin")}
            >
              Fill Admin Demo
            </button>
          </div>
          <p>Owner: user@example.com / User@123</p>
          <p>Admin: admin@example.com / Admin@123</p>
        </div>
      </div>
    </div>
  );
}

export default Login;

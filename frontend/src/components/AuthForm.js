import React, { useState } from "react";
import api from "../api/api";
import { IconCheck } from "./Icons";

function AuthForm({ onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const payload = isRegister
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password };

      const res = await api.post(endpoint, payload);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      onAuthSuccess(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split">
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <div className="brand-mark dark">
            <span className="brand-dot" />
            <span>JobTracker</span>
          </div>
          <h1>Every application, interview, and offer in one workspace.</h1>
          <p className="auth-brand-lead">
            Replace messy spreadsheets with a structured pipeline built for modern job seekers.
          </p>
          <ul className="auth-highlights">
            <li>
              <span className="highlight-icon"><IconCheck size={14} /></span>
              Track stages from Applied to Offer with live response metrics
            </li>
            <li>
              <span className="highlight-icon"><IconCheck size={14} /></span>
              Store compensation, location, posting links, and interview notes
            </li>
            <li>
              <span className="highlight-icon"><IconCheck size={14} /></span>
              Private, token-authenticated workspace synced to MongoDB
            </li>
          </ul>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${!isRegister ? "active" : ""}`}
              onClick={() => {
                setIsRegister(false);
                setError("");
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${isRegister ? "active" : ""}`}
              onClick={() => {
                setIsRegister(true);
                setError("");
              }}
            >
              Create Account
            </button>
          </div>

          <h2>{isRegister ? "Get started" : "Sign in to your account"}</h2>
          <p className="auth-subtitle">
            {isRegister
              ? "Create your personal career pipeline in seconds."
              : "Enter your credentials to access your applications."}
          </p>

          {error && <div className="alert-error">{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegister && (
              <div className="field">
                <label htmlFor="auth-name">Full name</label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  placeholder="Alex Rivera"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={100}
                  required
                />
              </div>
            )}
            <div className="field">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                name="email"
                type="email"
                placeholder="alex@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                name="password"
                type="password"
                placeholder={isRegister ? "8–128 characters" : "Enter your password"}
                value={form.password}
                onChange={handleChange}
                minLength={8}
                maxLength={128}
                required
              />
            </div>
            <button type="submit" className="btn-primary btn-full" disabled={loading}>
              {loading ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AuthForm;

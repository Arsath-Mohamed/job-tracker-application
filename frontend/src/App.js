import React, { useEffect, useState } from "react";
import AuthForm from "./components/AuthForm";
import JobForm from "./components/JobForm";
import JobList from "./components/JobList";
import "./App.css";

function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [reload, setReload] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const onUnauthorized = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
      setShowAddForm(false);
    };
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", onUnauthorized);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = (message, type = "success") => {
    setToast({ message, type });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setShowAddForm(false);
  };

  if (!user) {
    return <AuthForm onAuthSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }

  return (
    <div className="page-shell">
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="brand-mark">
            <span className="brand-dot" />
            <span className="brand-name">JobTracker</span>
            <span className="brand-divider">/</span>
            <span className="brand-section">Pipeline</span>
          </div>

          <div className="user-bar">
            <div className="user-pill">
              <span className="user-avatar">{getInitials(user.name)}</span>
              <span className="user-name">{user.name}</span>
            </div>
            <button type="button" className="btn-secondary btn-sm" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        </div>
      </nav>

      <main className="main-content">
        {toast && (
          <div className={`toast toast-${toast.type}`} role="status">
            {toast.message}
          </div>
        )}

        {showAddForm && (
          <JobForm
            onAdd={() => {
              setReload((prev) => prev + 1);
              setShowAddForm(false);
            }}
            onCancel={() => setShowAddForm(false)}
            onNotify={notify}
          />
        )}

        <JobList
          key={reload}
          onUnauthorized={handleLogout}
          onOpenAddForm={() => setShowAddForm(true)}
          onNotify={notify}
        />
      </main>
    </div>
  );
}

export default App;

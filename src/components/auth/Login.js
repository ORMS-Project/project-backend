import React, { useState } from "react";
import { Form, Button, Alert, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import api from "../../config/api";
import "./Login.css";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", { username, password });

      if (response.data.success) {
        const { user } = response.data;
        localStorage.setItem("user", JSON.stringify(user));

        if (user.role === "admin") navigate("/admin/dashboard");
        else if (user.role === "teacher") navigate("/teacher/dashboard");
        else if (user.role === "student") navigate("/student/dashboard");
        else setError("Unknown user role");
      } else {
        setError(response.data.message || "Login failed");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role) => {
    const demos = {
      admin: { username: "admin", password: "admin123" },
      teacher: { username: "teacher1", password: "teacher123" },
      student: { username: "student1", password: "student123" }
    };

    setUsername(demos[role].username);
    setPassword(demos[role].password);

    setTimeout(() => {
      document.getElementById("login-form").dispatchEvent(
        new Event("submit", { cancelable: true })
      );
    }, 150);
  };

  return (
    <div className="login-container">

      {/* LOGIN CARD */}
      <div className="login-card">
        <h2 className="login-title">Polytechnic RMS</h2>

        <p className="text-center text-muted mb-3">
          Login to access your dashboard
        </p>

        {error && (
          <Alert
            variant="danger"
            onClose={() => setError("")}
            dismissible
            className="py-2"
          >
            {error}
          </Alert>
        )}

        <Form id="login-form" onSubmit={handleSubmit}>
          <div className="input-box">
            <input
              type="text"
              placeholder="Username or Email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="input-box">
            <input
              type="password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <button className="login-btn" disabled={loading}>
            {loading ? (
              <>
                <Spinner
                  animation="border"
                  size="sm"
                  className="me-2"
                />
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </Form>

        {/* DEMO LOGIN BUTTONS */}
        <div className="demo-section">
          <h6 className="text-muted text-center mb-2">Demo Login</h6>

          <button
            className="demo-btn admin"
            disabled={loading}
            onClick={() => handleDemoLogin("admin")}
          >
            Login as Admin
          </button>

          <button
            className="demo-btn teacher"
            disabled={loading}
            onClick={() => handleDemoLogin("teacher")}
          >
            Login as Teacher
          </button>

          <button
            className="demo-btn student"
            disabled={loading}
            onClick={() => handleDemoLogin("student")}
          >
            Login as Student
          </button>
        </div>

        <p className="footer-year">
          © {new Date().getFullYear()} Polytechnic Result System
        </p>
      </div>
    </div>
  );
};

export default Login;

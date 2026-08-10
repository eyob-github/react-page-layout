import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const validEmail = "admin@example.com";
    const validPassword = "admin123";

    if (email === validEmail && password === validPassword) {
      localStorage.setItem("isAuthenticated", "true");

      navigate("/dashboard");
      return;
    }

    setError("Invalid email or password");
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-heading">
          <p className="login-eyebrow">StockPilot</p>

          <h1>Welcome back</h1>

          <p>Sign in to access your inventory dashboard.</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>

            <input
              id="email"
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <input
              id="password"
              type="password"
              placeholder="admin123"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-button">
            Sign In
          </button>
        </form>

        <div className="demo-credentials">
          <p>Demo credentials</p>
          <span>Email: admin@example.com</span>
          <span>Password: admin123</span>
        </div>
      </div>
    </div>
  );
}

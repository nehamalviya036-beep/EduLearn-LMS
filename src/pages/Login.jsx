import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setBusy(true);
    try {
      await login(email.trim(), password);
    } catch (authError) {
      setBusy(false);
      setError(authError.message);
      return;
    }
    setBusy(false);

    navigate("/", { replace: true });
  };

  return (
    <AuthLayout>
      <h1>Welcome back</h1>
      <p className="auth-subtitle">Sign in to continue your learning journey.</p>

      <form onSubmit={handleLogin}>
        <div className="field">
          <label htmlFor="login-email">Email address</label>
          <div className="input-wrap">
            <Mail size={18} className="field-icon" aria-hidden="true" />
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="login-password">Password</label>
          <div className="input-wrap">
            <Lock size={18} className="field-icon" aria-hidden="true" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && (
          <p className="auth-error" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        <button type="submit" className="btn-primary auth-submit" disabled={busy}>
          {busy ? <Loader2 className="spin" size={20} aria-hidden="true" /> : "Log in"}
        </button>
      </form>

      <p className="auth-footer">
        New to EduLearn? <Link to="/register">Create an account</Link>
      </p>
    </AuthLayout>
  );
}

export default Login;

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim() || !email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6 || !/\d/.test(password)) {
      setError("Password must be at least 6 characters and include a number.");
      return;
    }

    setBusy(true);
    try {
      await register(fullName.trim(), email.trim(), password);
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
      <h1>Create your account</h1>
      <p className="auth-subtitle">
        Join EduLearn and start tracking courses, deadlines and certificates.
      </p>

      <form onSubmit={handleRegister}>
        <div className="field">
          <label htmlFor="register-name">Full name</label>
          <div className="input-wrap">
            <User size={18} className="field-icon" aria-hidden="true" />
            <input
              id="register-name"
              type="text"
              placeholder="Your name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="register-email">Email address</label>
          <div className="input-wrap">
            <Mail size={18} className="field-icon" aria-hidden="true" />
            <input
              id="register-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="register-password">Password</label>
          <div className="input-wrap">
            <Lock size={18} className="field-icon" aria-hidden="true" />
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              aria-describedby="register-password-hint"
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
          <p className="field-hint" id="register-password-hint">
            At least 6 characters, including a number.
          </p>
        </div>

        {error && (
          <p className="auth-error" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        <button type="submit" className="btn-primary auth-submit" disabled={busy}>
          {busy ? (
            <Loader2 className="spin" size={20} aria-hidden="true" />
          ) : (
            "Create account"
          )}
        </button>
      </form>

      <p className="auth-footer">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}

export default Register;

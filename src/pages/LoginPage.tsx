import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShowtimeLogo } from "../components/ShowtimeLogo";
import { useAuth } from "../features/auth/AuthContext";
import "../styles/showtime-theme.css";

function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="st-auth-page">
      <div className="st-auth-backdrop" aria-hidden="true">
        <div className="st-auth-orb st-auth-orb-one" />
        <div className="st-auth-orb st-auth-orb-two" />
      </div>

      <section className="st-auth-card">
        <header className="st-auth-header">
          <ShowtimeLogo variant="auth" />
          <h1 className="st-auth-title">{title}</h1>
          <p className="st-auth-subtitle">{subtitle}</p>
        </header>
        {children}
      </section>
    </main>
  );
}

const validEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const accessDenied = Boolean(
    (location.state as { accessDenied?: boolean } | null)?.accessDenied,
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState(
    accessDenied
      ? "Your account profile is missing or inactive. Contact your administrator."
      : "",
  );
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!validEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Enter your password.");
      return;
    }

    setBusy(true);
    const result = await signIn(email, password);
    setBusy(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    const from = (location.state as { from?: string } | null)?.from;
    const role = result.profile?.role;

    // Role always takes priority over an old/stale redirect path.
    if (role === "admin") {
      navigate(from?.startsWith("/admin") ? from : "/admin", {
        replace: true,
      });
    } else {
      navigate(from?.startsWith("/employee") ? from : "/employee", {
        replace: true,
      });
    }
  }

  return (
    <AuthShell
      title="Welcome Back"
      subtitle="Sign in to continue your daily reflection."
    >
      <form className="st-auth-form" onSubmit={submit} noValidate>
        <div className="st-field">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            className="st-input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@showtimeconsulting.in"
            disabled={busy}
          />
        </div>

        <div className="st-field">
          <div className="st-field-label-row">
            <label htmlFor="password">Password</label>
            <Link className="st-inline-link" to="/forgot-password">
              Forgot password?
            </Link>
          </div>

          <div className="st-password-wrap">
            <input
              id="password"
              className="st-input"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              disabled={busy}
            />
            <button
              type="button"
              className="st-password-toggle"
              onClick={() => setVisible((prev) => !prev)}
              aria-label={visible ? "Hide password" : "Show password"}
              disabled={busy}
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && (
          <p className="st-alert st-alert-error" role="alert">
            {error}
          </p>
        )}

        <button className="st-btn-primary" type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Login"}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </form>

      <div className="st-auth-footer">
        Don&apos;t have an account? <Link to="/create-account">Sign Up</Link>
      </div>

      <p className="st-auth-note">
        Your account stays signed in on this device until you sign out.
      </p>
    </AuthShell>
  );
}

export function CreateAccountPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Enter your full name.");
      return;
    }

    if (!validEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }

    if (password !== confirm) {
      setError("Your passwords do not match.");
      return;
    }

    setBusy(true);
    const result = await signUp(name, email, password);
    setBusy(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    navigate("/employee", { replace: true });
  }

  return (
    <AuthShell
      title="Create Your Account"
      subtitle="Start your journey towards a better workplace experience."
    >
      <form className="st-auth-form" onSubmit={submit} noValidate>
        <div className="st-field">
          <label htmlFor="name">Employee Name</label>
          <input
            id="name"
            className="st-input"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            disabled={busy}
          />
        </div>

        <div className="st-field">
          <label htmlFor="signup-email">Email Address</label>
          <input
            id="signup-email"
            className="st-input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@showtimeconsulting.in"
            disabled={busy}
          />
        </div>

        <div className="st-field">
          <label htmlFor="signup-password">Password</label>
          <div className="st-password-wrap">
            <input
              id="signup-password"
              className="st-input"
              type={visible ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              disabled={busy}
            />
            <button
              type="button"
              className="st-password-toggle"
              onClick={() => setVisible((prev) => !prev)}
              aria-label={visible ? "Hide password" : "Show password"}
              disabled={busy}
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="st-field">
          <label htmlFor="confirm-password">Confirm Password</label>
          <div className="st-password-wrap">
            <input
              id="confirm-password"
              className="st-input"
              type={confirmVisible ? "text" : "password"}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter your password"
              disabled={busy}
            />
            <button
              type="button"
              className="st-password-toggle"
              onClick={() => setConfirmVisible((prev) => !prev)}
              aria-label={
                confirmVisible
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              disabled={busy}
            >
              {confirmVisible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && (
          <p className="st-alert st-alert-error" role="alert">
            {error}
          </p>
        )}

        <button className="st-btn-primary" type="submit" disabled={busy}>
          {busy ? "Creating account…" : "Sign Up"}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </form>

      <div className="st-auth-footer">
        Already have an account? <Link to="/login">Login</Link>
      </div>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!validEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }

    setBusy(true);
    const result = await resetPassword(email);
    setBusy(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSent(true);
  }

  return (
    <AuthShell
      title={sent ? "Check Your Email" : "Reset Password"}
      subtitle={
        sent
          ? "Password reset instructions have been sent to your email address."
          : "Enter the email address linked to your account."
      }
    >
      {sent ? (
        <div className="st-auth-center-actions">
          <p className="st-alert st-alert-info">
            Open the link in your email to choose a new password.
          </p>
          <div className="st-auth-footer" style={{ width: "100%" }}>
            <Link to="/login">Back to Login</Link>
          </div>
        </div>
      ) : (
        <>
          <form className="st-auth-form" onSubmit={submit} noValidate>
            <div className="st-field">
              <label htmlFor="reset-email">Email Address</label>
              <input
                id="reset-email"
                className="st-input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@showtimeconsulting.in"
                disabled={busy}
              />
            </div>

            {error && (
              <p className="st-alert st-alert-error" role="alert">
                {error}
              </p>
            )}

            <button className="st-btn-primary" type="submit" disabled={busy}>
              {busy ? "Preparing reset…" : "Send Reset Link"}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>

          <div className="st-auth-footer">
            Remembered your password? <Link to="/login">Back to Login</Link>
          </div>
        </>
      )}
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const { updatePassword, isPasswordRecovery, loading } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }

    if (password !== confirm) {
      setError("Your passwords do not match.");
      return;
    }

    if (!isPasswordRecovery) return;
    setBusy(true);
    const result = await updatePassword(password);
    setBusy(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setDone(true);
  }

  return (
    <AuthShell
      title={done ? "Password Updated" : "Choose a New Password"}
      subtitle={
        done
          ? "Your password has been updated successfully."
          : "Create a new password for your Employee Vibe account."
      }
    >
      {loading ? (
        <div className="st-auth-center-actions">
          <p className="st-auth-subtitle">Checking your password reset link…</p>
          <div className="st-spinner" role="status" aria-label="Loading" />
        </div>
      ) : done ? (
        <div className="st-auth-center-actions">
          <button
            className="st-btn-primary"
            type="button"
            onClick={() => navigate("/login", { replace: true })}
          >
            Continue to Login
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      ) : !isPasswordRecovery ? (
        <div className="st-auth-center-actions">
          <p className="st-alert st-alert-error" role="alert">
            Your password reset session is missing or expired. Please request a
            new password reset link.
          </p>
          <div className="st-auth-footer" style={{ width: "100%" }}>
            <Link to="/forgot-password">Request a new reset link</Link>
            {" · "}
            <Link to="/login">Back to Login</Link>
          </div>
        </div>
      ) : (
        <form className="st-auth-form" onSubmit={submit} noValidate>
          <div className="st-field">
            <label htmlFor="new-password">New Password</label>
            <div className="st-password-wrap">
              <input
                id="new-password"
                className="st-input"
                type={visible ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                disabled={busy}
              />
              <button
                type="button"
                className="st-password-toggle"
                onClick={() => setVisible((prev) => !prev)}
                aria-label={visible ? "Hide password" : "Show password"}
                disabled={busy}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="st-field">
            <label htmlFor="new-confirm">Confirm New Password</label>
            <input
              id="new-confirm"
              className="st-input"
              type={visible ? "text" : "password"}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter your password"
              disabled={busy}
            />
          </div>

          {error && (
            <p className="st-alert st-alert-error" role="alert">
              {error}
            </p>
          )}

          <button className="st-btn-primary" type="submit" disabled={busy}>
            {busy ? "Updating…" : "Update Password"}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </form>
      )}
    </AuthShell>
  );
}

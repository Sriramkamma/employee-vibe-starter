import { ShowtimeLogo } from "./ShowtimeLogo";
import "../styles/showtime-theme.css";

export function SessionLoading() {
  return (
    <main className="st-auth-page" aria-busy="true" aria-live="polite">
      <div className="st-auth-backdrop" aria-hidden="true">
        <div className="st-auth-orb st-auth-orb-one" />
        <div className="st-auth-orb st-auth-orb-two" />
      </div>

      <section className="st-auth-card st-loading-card">
        <ShowtimeLogo variant="auth" />
        <h1 className="st-auth-title">Restoring your session</h1>
        <p className="st-auth-subtitle">
          Just a moment while we verify your account.
        </p>
        <div className="st-spinner" role="status" aria-label="Loading" />
      </section>
    </main>
  );
}

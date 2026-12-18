import { useEffect, useState, useCallback } from "react";
import { Check, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ShowtimeLogo } from "../components/ShowtimeLogo";
import { SplineLandingVisual } from "../components/SplineLandingVisual";
import { useAuth } from "../features/auth/AuthContext";
import {
  getRecentCheckInsForUser,
  getTodayCheckIn,
  type CheckInRecord,
} from "../features/checkin/checkInService";
import {
  formatLandingDate,
  getBusinessDate,
  getCurrentBusinessWeekRange,
} from "../utils/dateUtils";
import "../styles/showtime-theme.css";

export function EmployeeHomePage() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const displayName =
    profile?.firstName?.trim() ||
    profile?.fullName?.trim().split(/\s+/)[0] ||
    user?.name?.trim().split(/\s+/)[0] ||
    "there";

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [todayRecord, setTodayRecord] = useState<CheckInRecord | null>(null);
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>([]);
  const [statusError, setStatusError] = useState(false);
  const [businessDate, setBusinessDate] = useState(getBusinessDate());
  const [formattedDate, setFormattedDate] = useState(() => formatLandingDate());

  const checkTodayPulse = useCallback(async () => {
    if (!user) {
      setCheckingStatus(false);
      return;
    }

    setCheckingStatus(true);
    try {
      const record = await getTodayCheckIn(user.id);
      setTodayRecord(record);
      setStatusError(false);
    } catch (err) {
      console.error("Failed to verify today's check-in status:", err);
      setStatusError(true);
    } finally {
      setCheckingStatus(false);
    }
  }, [user]);

  useEffect(() => {
    void checkTodayPulse();
  }, [checkTodayPulse]);

  useEffect(() => {
    let active = true;

    const updateDateAndRecords = async () => {
      const today = getBusinessDate();
      if (active) {
        setFormattedDate(formatLandingDate());
      }
      if (today !== businessDate && active) {
        setBusinessDate(today);
        void checkTodayPulse();
      }
      if (user) {
        try {
          const { start, end } = getCurrentBusinessWeekRange(today);
          const records = await getRecentCheckInsForUser(user.id, start, end);
          if (active) setCheckIns(records);
        } catch (error) {
          console.error("Failed to load check-in history:", error);
        }
      }
    };

    void updateDateAndRecords();
    const timer = window.setInterval(() => {
      void updateDateAndRecords();
    }, 60_000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [businessDate, checkTodayPulse, user]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  const weekRange = getCurrentBusinessWeekRange(businessDate);
  const thisWeekCheckIns = checkIns.filter(
    (record) => record.date >= weekRange.start && record.date <= weekRange.end,
  );

  return (
    <main className="st-landing">
      <section className="st-landing-left">
        <header className="st-landing-header">
          <ShowtimeLogo variant="landing" />
          <button
            className="st-signout-btn"
            type="button"
            onClick={handleSignOut}
          >
            <LogOut size={15} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </header>

        <div className="st-landing-hero">
          <p className="st-landing-date">{formattedDate}</p>
          <h1 className="st-landing-headline">
            Take a moment
            <br />
            to reflect, {displayName}.
          </h1>
          <button
            className="st-begin-btn"
            type="button"
            onClick={() => navigate("/employee/check-in")}
          >
            Begin
          </button>
        </div>

        <footer className="st-landing-footer" aria-live="polite">
          {!checkingStatus && statusError ? (
            <span role="alert">
              Couldn&apos;t sync today&apos;s status.{" "}
              <button
                type="button"
                className="st-status-retry"
                onClick={() => void checkTodayPulse()}
              >
                Retry
              </button>
            </span>
          ) : !checkingStatus && todayRecord ? (
            <span className="st-status-pill">
              <Check size={13} strokeWidth={2.5} aria-hidden="true" />
              Today&apos;s reflection recorded
            </span>
          ) : null}

          {!checkingStatus && thisWeekCheckIns.length > 0 && (
            <span>
              {thisWeekCheckIns.length}{" "}
              {thisWeekCheckIns.length === 1 ? "check-in" : "check-ins"} this
              week
            </span>
          )}
        </footer>
      </section>

      <aside className="st-landing-right" aria-hidden="true">
        <SplineLandingVisual />
      </aside>
    </main>
  );
}

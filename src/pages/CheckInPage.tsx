import { useEffect, useState, type KeyboardEvent } from "react";
import {
  Activity,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock3,
  Cloud,
  CloudRain,
  Coffee,
  Ellipsis,
  House,
  Leaf,
  ListChecks,
  Loader2,
  LockKeyhole,
  Meh,
  MessagesSquare,
  NotebookPen,
  Sun,
  Target,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ShowtimeLogo } from "../components/ShowtimeLogo";
import { SplineReflectionStage } from "../components/SplineReflectionStage";
import { useAuth } from "../features/auth/AuthContext";
import { getTodayCheckIn, saveCheckIn } from "../features/checkin/checkInService";
import {
  JOURNEY_STEPS,
  mapReflectionToCheckInPayload,
  REFLECTION_QUESTIONS,
  type ReflectionAnswers,
} from "../features/checkin/reflectionQuestions";
import { getBusinessDate } from "../utils/dateUtils";
import "../styles/showtime-theme.css";

const TOTAL_STEPS = REFLECTION_QUESTIONS.length;
const LAST_STEP_INDEX = TOTAL_STEPS - 1;

function getOptionIcon(value: string) {
  switch (value) {
    // Question 1 – Employee Mood
    case "Good":
      return Sun;
    case "Okay":
      return Meh;
    case "Stretched":
      return Activity;
    case "Overwhelmed":
      return CloudRain;
    case "Hard to say":
      return Cloud;
    // Question 2 – Understanding Headspace
    case "Workload or deadlines":
      return BriefcaseBusiness;
    case "Unclear priorities":
      return Target;
    case "A conversation or team issue":
      return MessagesSquare;
    case "Something outside work":
      return House;
    case "I'm good today":
      return Leaf;
    case "Something else":
      return Ellipsis;
    // Question 3 – Understanding Support Needs
    case "A short break":
      return Coffee;
    case "Space to write":
      return NotebookPen;
    case "Help sorting priorities":
      return ListChecks;
    case "Someone to talk to":
      return MessagesSquare;
    case "I'm not sure yet":
      return Cloud;
    case "I'm good for now":
      return CheckCircle2;
    default:
      return CheckCircle2;
  }
}

export function CheckInPage() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const [screen, setScreen] = useState<"checkin" | "done">("checkin");
  const [checkingExisting, setCheckingExisting] = useState(true);
  const [verificationError, setVerificationError] = useState<string | null>(
    null,
  );
  const [verifiedDate, setVerifiedDate] = useState(getBusinessDate());

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<"forward" | "backward">("forward");
  const [answers, setAnswers] = useState<ReflectionAnswers>({});
  const [leadershipMessageText, setLeadershipMessageText] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const displayName =
    profile?.firstName?.trim() ||
    profile?.fullName?.trim().split(/\s+/)[0] ||
    user?.name?.trim().split(/\s+/)[0] ||
    "there";

  // Verify against Supabase whether today's check-in (Asia/Kolkata) already exists.
  useEffect(() => {
    let active = true;

    async function checkExistingCheckIn() {
      if (!user) {
        if (active) setCheckingExisting(false);
        return;
      }

      try {
        const existing = await getTodayCheckIn(user.id);
        if (!active) return;
        setVerificationError(null);
        if (existing) {
          setScreen("done");
        }
      } catch (err) {
        console.error("Failed to check existing check-in:", err);
        if (active) {
          setVerificationError(
            "Today's check-in status could not be verified. Please retry before starting.",
          );
        }
      } finally {
        if (active) {
          setCheckingExisting(false);
        }
      }
    }

    void checkExistingCheckIn();

    return () => {
      active = false;
    };
  }, [user]);

  // Keep check-in aligned with Asia/Kolkata business calendar date rollover.
  useEffect(() => {
    if (!user) return;
    const timer = window.setInterval(() => {
      const today = getBusinessDate();
      if (today === verifiedDate) return;
      setVerifiedDate(today);
      setCheckingExisting(true);
      void getTodayCheckIn(user.id)
        .then((existing) => {
          if (existing) {
            setScreen("done");
          } else {
            setScreen("checkin");
            setStep(0);
            setAnswers({});
            setLeadershipMessageText("");
          }
          setVerificationError(null);
        })
        .catch(() => {
          setVerificationError(
            "Today's check-in status could not be verified. Retry before submitting.",
          );
        })
        .finally(() => setCheckingExisting(false));
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [user, verifiedDate]);

  const retryVerification = () => {
    if (!user) return;
    setVerificationError(null);
    setCheckingExisting(true);
    void getTodayCheckIn(user.id)
      .then((existing) => {
        if (existing) setScreen("done");
      })
      .catch(() => {
        setVerificationError(
          "Today's check-in status could not be verified. Check your connection and retry.",
        );
      })
      .finally(() => setCheckingExisting(false));
  };

  const activeQuestion = REFLECTION_QUESTIONS[step];
  const selectedAnswer = answers[activeQuestion.id];
  const isLastStep = step === LAST_STEP_INDEX;
  const isLeadershipStep = activeQuestion.id === "leadership_request";
  const noteVisible = isLeadershipStep && selectedAnswer === "Yes, please";

  const selectOption = (value: string) => {
    if (saving) return;

    setAnswers((prev) => ({
      ...prev,
      [activeQuestion.id]: value,
    }));

    if (saveError) setSaveError(null);
  };

  const handleOptionKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const count = activeQuestion.options.length;
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % count;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + count) % count;
    }
    if (nextIndex !== null) {
      event.preventDefault();
      const target = activeQuestion.options[nextIndex];
      selectOption(target.value);
      const sibling = event.currentTarget.parentElement?.children[nextIndex] as
        | HTMLButtonElement
        | undefined;
      sibling?.focus();
    }
  };

  const goBack = () => {
    if (saving) return;
    if (step === 0) {
      navigate("/employee");
      return;
    }
    setDirection("backward");
    setSaveError(null);
    setStep((prev) => prev - 1);
  };

  const jumpToStep = (targetStep: number) => {
    if (saving || targetStep === step || targetStep > step) return;
    setDirection("backward");
    setSaveError(null);
    setStep(targetStep);
  };

  const goContinue = async () => {
    if (saving || !selectedAnswer) return;

    if (!isLastStep) {
      setDirection("forward");
      setSaveError(null);
      setStep((prev) => prev + 1);
      return;
    }

    if (
      !user ||
      !answers.emotional_state ||
      !answers.headspace ||
      !answers.immediate_support ||
      !answers.leadership_request
    ) {
      setSaveError("Please select an answer for all four questions.");
      return;
    }

    setSaving(true);
    setSaveError(null);

    try {
      const payload = mapReflectionToCheckInPayload({
        answers: {
          emotional_state: answers.emotional_state,
          headspace: answers.headspace,
          immediate_support: answers.immediate_support,
          leadership_request: answers.leadership_request,
        },
        leadershipMessageText,
      });

      await saveCheckIn({
        userId: user.id,
        userName: user.name,
        mood: payload.mood,
        workload: payload.workload,
        requestedSupport: payload.requestedSupport,
        answers: payload.answers,
        leadershipMessage: payload.leadershipMessage,
      });

      setScreen("done");
    } catch (error) {
      console.error("Check-in submission failed:", error);
      setSaveError(
        error instanceof Error
          ? error.message
          : "Unable to save your check-in. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const progressPct = ((step + 1) / TOTAL_STEPS) * 100;

  // ── Checking status loading view ──
  if (checkingExisting) {
    return (
      <main className="st-checkin-page" aria-busy="true" aria-live="polite">
        <div className="st-checkin-ambient" aria-hidden="true">
          <div className="st-checkin-float st-checkin-float-one" />
          <div className="st-checkin-float st-checkin-float-two" />
        </div>

        <section className="st-done-card">
          <ShowtimeLogo variant="auth" />
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              color: "#556c7c",
              fontSize: "15px",
            }}
          >
            <Loader2 size={18} className="pulse-spin" aria-hidden="true" />
            <span>Checking today&apos;s check-in status…</span>
          </div>
        </section>
      </main>
    );
  }

  // ── Verification error view ──
  if (verificationError) {
    return (
      <main className="st-checkin-page">
        <div className="st-checkin-ambient" aria-hidden="true">
          <div className="st-checkin-float st-checkin-float-one" />
          <div className="st-checkin-float st-checkin-float-two" />
        </div>

        <section className="st-done-card" role="alert">
          <ShowtimeLogo variant="auth" />
          <p className="st-alert st-alert-error">{verificationError}</p>
          <button
            className="st-btn-primary"
            type="button"
            style={{ marginTop: "18px" }}
            onClick={retryVerification}
          >
            Retry
          </button>
        </section>
      </main>
    );
  }

  // ── Done / Already Completed view ──
  if (screen === "done") {
    return (
      <main className="st-checkin-page">
        <div className="st-checkin-ambient" aria-hidden="true">
          <div className="st-checkin-float st-checkin-float-one" />
          <div className="st-checkin-float st-checkin-float-two" />
        </div>

        <section className="st-done-card">
          <ShowtimeLogo variant="auth" />
          <div className="st-done-orb" aria-hidden="true">
            <Check size={34} strokeWidth={2.5} />
          </div>
          <p className="st-reflection-eyebrow">Check-in Complete</p>
          <h1 className="st-auth-title">Thank you, {displayName}.</h1>
          <p className="st-auth-subtitle">
            Your daily check-in has been recorded safely.
          </p>

          <div className="st-done-summary">
            <div className="st-done-row">
              <span className="st-done-icon" aria-hidden="true">
                <Check size={14} strokeWidth={2.6} />
              </span>
              <span>Today&apos;s check-in is complete.</span>
            </div>
            <div className="st-done-row">
              <span className="st-done-icon" aria-hidden="true">
                <Clock3 size={14} />
              </span>
              <span>Come back tomorrow for your next check-in.</span>
            </div>
          </div>

          <button
            className="st-btn-primary"
            type="button"
            onClick={() => navigate("/employee")}
          >
            Back to Home
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="st-checkin-page">
      <div className="st-checkin-ambient" aria-hidden="true">
        <div className="st-checkin-float st-checkin-float-one" />
        <div className="st-checkin-float st-checkin-float-two" />
      </div>

      {/* Split-Screen 4-Step Check-In Card */}
      <div className="st-checkin-stage">
        <section className="st-reflection-card st-split-card">
          {/* Left Panel: 4-Step Questionnaire */}
          <div className="st-split-content">
            <header className="st-split-brand-row">
              <ShowtimeLogo variant="landing" className="st-checkin-logo" />
              <span className="st-step-count" aria-live="polite">
                Step {step + 1} of {TOTAL_STEPS}
              </span>
            </header>

            {/* 4-Step Named Journey Stepper */}
            <nav
              className="st-journey-stepper st-three-stepper"
              aria-label="Daily check-in steps"
            >
              {JOURNEY_STEPS.map((item, index) => {
                const isActive = index === step;
                const isDone = index < step;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`st-journey-step${isActive ? " is-active" : ""}${isDone ? " is-done" : ""}`}
                    onClick={() => jumpToStep(index)}
                    disabled={!isDone || saving}
                    aria-current={isActive ? "step" : undefined}
                  >
                    <span className="st-journey-dot" aria-hidden="true">
                      {isDone ? <Check size={11} strokeWidth={3} /> : index + 1}
                    </span>
                    <span className="st-journey-label">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="st-split-progress" aria-hidden="true">
              <span style={{ width: `${progressPct}%` }} />
            </div>

            <div
              key={step}
              className={`st-split-step-body ${direction === "backward" ? "is-backward" : "is-forward"}`}
            >
              <div className="st-reflection-head st-split-heading">
                <div className="st-reflection-heading-copy">
                  <h1
                    id="reflection-question-title"
                    className="st-reflection-title"
                  >
                    {activeQuestion.prompt}
                  </h1>
                  <p className="st-reflection-helper">
                    {activeQuestion.description}
                  </p>
                </div>
              </div>

              <div
                role="radiogroup"
                aria-labelledby="reflection-question-title"
                className="st-options-grid st-two-col-grid"
              >
                {activeQuestion.options.map((option, index) => {
                  const isSelected = selectedAnswer === option.value;
                  const Icon = getOptionIcon(option.value);
                  const isOddSpan =
                    activeQuestion.options.length % 2 === 1 &&
                    index === activeQuestion.options.length - 1;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`st-option-card${isSelected ? " is-selected" : ""}${isOddSpan ? " is-span-last" : ""}`}
                      style={
                        { "--st-opt-index": index } as React.CSSProperties
                      }
                      onClick={() => selectOption(option.value)}
                      onKeyDown={(e) => handleOptionKeyDown(e, index)}
                      disabled={saving}
                    >
                      <span className="st-option-icon" aria-hidden="true">
                        <Icon size={19} strokeWidth={1.75} />
                      </span>
                      <span className="st-option-text">
                        <span className="st-option-label">{option.label}</span>
                      </span>
                      <span className="st-option-indicator" aria-hidden="true">
                        <Check size={13} strokeWidth={2.8} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {noteVisible && (
                <div className="st-note-box">
                  <label htmlFor="leadership-message" className="st-note-label">
                    What would you like the leadership team to know? (Optional)
                  </label>
                  <p className="st-note-sub">
                    Share what is happening or what kind of support would help.
                  </p>
                  <textarea
                    id="leadership-message"
                    className="st-note-textarea"
                    value={leadershipMessageText}
                    onChange={(e) => setLeadershipMessageText(e.target.value)}
                    placeholder="Briefly describe your concern or the support you need..."
                    maxLength={1000}
                    rows={3}
                    disabled={saving}
                  />
                </div>
              )}

              {saveError && (
                <p
                  className="st-alert st-alert-error"
                  style={{ marginTop: "16px" }}
                  role="alert"
                >
                  {saveError}
                </p>
              )}

              <div className="st-reflection-actions">
                <button
                  type="button"
                  className="st-btn-secondary"
                  onClick={goBack}
                  disabled={saving}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                  Back
                </button>

                <button
                  type="button"
                  className="st-btn-primary st-continue-btn"
                  disabled={saving || !selectedAnswer}
                  onClick={() => void goContinue()}
                >
                  {isLastStep
                    ? saving
                      ? "Submitting…"
                      : "Submit check-in"
                    : "Continue"}
                  <ArrowRight
                    size={18}
                    className="st-continue-arrow"
                    aria-hidden="true"
                  />
                </button>
              </div>

              <p className="st-confidential-note">
                <LockKeyhole size={13} aria-hidden="true" />
                <span>
                  Your check-in is private and stored securely.
                </span>
              </p>
            </div>
          </div>

          {/* Right Panel: Cohesive 3D Spatial Studio */}
          <SplineReflectionStage
            step={step}
            selectedOption={selectedAnswer}
          />
        </section>
      </div>
    </main>
  );
}

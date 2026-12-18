import "../styles/showtime-theme.css";

export type SplineReflectionStageProps = {
  step: number;
  selectedOption?: string;
};

type ReflectionArtwork = {
  src: string;
  caption: string;
};

const ARTWORK_BY_OPTION: Record<string, ReflectionArtwork> = {
  // Question 1 — Mood
  "Good": { src: "question_1/01_good.webp", caption: "Good" },
  "Okay": { src: "question_1/02_okay.webp", caption: "Okay" },
  "Stretched": { src: "question_1/03_stretched.webp", caption: "Stretched" },
  "Overwhelmed": { src: "question_1/04_overwhelmed.webp", caption: "Overwhelmed" },
  "Hard to say": { src: "question_1/05_hard_to_say.webp", caption: "Hard to say" },

  // Question 2 — Headspace
  "Workload or deadlines": { src: "question_2/01_workload_or_deadlines.webp", caption: "Workload or deadlines" },
  "Unclear priorities": { src: "question_2/02_unclear_priorities.webp", caption: "Unclear priorities" },
  "A conversation or team issue": { src: "question_2/03_conversation_or_team_issue.webp", caption: "A conversation or team issue" },
  "Something outside work": { src: "question_2/04_something_outside_work.webp", caption: "Something outside work" },
  "Something else": { src: "question_2/05_something_else.webp", caption: "Something else" },
  "I'm good today": { src: "question_2/06_im_good_today.webp", caption: "I'm good today" },

  // Question 3 — Support
  "A short break": { src: "question_3/01_short_break.webp", caption: "A short break" },
  "Space to write": { src: "question_3/02_space_to_write.webp", caption: "Space to write" },
  "Help sorting priorities": { src: "question_3/03_help_sorting_priorities.webp", caption: "Help sorting priorities" },
  "Someone to talk to": { src: "question_3/04_someone_to_talk_to.webp", caption: "Someone to talk to" },
  "I'm not sure yet": { src: "question_3/05_not_sure_yet.webp", caption: "I'm not sure yet" },
  "I'm good for now": { src: "question_3/06_good_for_now.webp", caption: "I'm good for now" },
  "Yes, please": { src: "question_3/04_someone_to_talk_to.webp", caption: "Someone to talk to" },
  "Not right now": { src: "question_3/06_good_for_now.webp", caption: "I'm good for now" },
};

const DEFAULT_ARTWORK: ReflectionArtwork[] = [
  { src: "question_1/01_good.webp", caption: "How are you feeling?" },
  { src: "question_2/01_workload_or_deadlines.webp", caption: "What shapes your headspace?" },
  { src: "question_3/04_someone_to_talk_to.webp", caption: "Would you like a follow-up?" },
];

export function SplineReflectionStage({
  step,
  selectedOption,
}: SplineReflectionStageProps) {
  const activeOption = selectedOption;
  const artwork = (activeOption && ARTWORK_BY_OPTION[activeOption]) || DEFAULT_ARTWORK[step] || DEFAULT_ARTWORK[0];
  const stageLabel = ["01 / MOOD", "02 / HEADSPACE", "03 / SUPPORT", "04 / FOLLOW-UP"][step] ?? "DAILY CHECK-IN";
  const questionCaption = ["How are you feeling?", "What shapes your headspace?", "What would help right now?", "Would you like a follow-up?"][step] ?? "Daily check-in";

  return (
    <aside
      className="st-visual-stage st-spline-visual-stage"
      aria-label={`${stageLabel}: ${activeOption ?? questionCaption}`}
    >
      <img
        key={artwork.src}
        src={`/assets/employee-reflection/${artwork.src}`}
        alt=""
        aria-hidden="true"
        className="st-reflection-option-image"
        draggable={false}
      />

      <div className="st-reflection-visual-topline" aria-hidden="true">
        <span className="st-reflection-visual-mark">SHOWTIME <span>·</span> CHECK-IN</span>
        <span className="st-reflection-visual-index">{stageLabel}</span>
      </div>

      <div className="st-visual-orbit-pill" aria-hidden="true">
        <span className="st-visual-orbit-dot" />
        <span>Employee reflection</span>
      </div>
    </aside>
  );
}

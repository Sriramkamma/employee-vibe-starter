export type ReflectionStepId = "mood" | "headspace" | "support" | "leadership";

export type ReflectionQuestionId =
  | "emotional_state"
  | "headspace"
  | "immediate_support"
  | "leadership_request";

export type ReflectionOption = {
  value: string;
  label: string;
};

export type ReflectionQuestion = {
  id: ReflectionQuestionId;
  stepId: ReflectionStepId;
  stepLabel: string;
  prompt: string;
  description: string;
  options: ReflectionOption[];
};

export const JOURNEY_STEPS: Array<{ id: ReflectionStepId; label: string }> = [
  { id: "mood", label: "Mood" },
  { id: "headspace", label: "Headspace" },
  { id: "support", label: "Support" },
  { id: "leadership", label: "Follow-up" },
];

export const REFLECTION_QUESTIONS: ReflectionQuestion[] = [
  {
    id: "emotional_state",
    stepId: "mood",
    stepLabel: "Mood",
    prompt: "How are you feeling at work today?",
    description:
      "Take a moment to check in with yourself. How are you feeling right now?",
    options: [
      { value: "Good", label: "Good" },
      { value: "Okay", label: "Okay" },
      { value: "Stretched", label: "Stretched" },
      { value: "Overwhelmed", label: "Overwhelmed" },
      { value: "Hard to say", label: "Hard to say" },
    ],
  },
  {
    id: "headspace",
    stepId: "headspace",
    stepLabel: "Headspace",
    prompt: "What's taking up the most headspace?",
    description:
      "Choose what has the biggest hold on your attention today.",
    options: [
      { value: "Workload or deadlines", label: "Workload or deadlines" },
      {
        value: "Unclear priorities",
        label: "Unclear priorities",
      },
      {
        value: "A conversation or team issue",
        label: "A conversation or team issue",
      },
      { value: "Something outside work", label: "Something outside work" },
      { value: "Something else", label: "Something else" },
      { value: "I'm good today", label: "I'm good today" },
    ],
  },
  {
    id: "immediate_support",
    stepId: "support",
    stepLabel: "Support",
    prompt: "What would help right now?",
    description:
      "Let us know what kind of support or space would be most helpful.",
    options: [
      {
        value: "A short break",
        label: "A short break",
      },
      { value: "Space to write", label: "Space to write" },
      {
        value: "Help sorting priorities",
        label: "Help sorting priorities",
      },
      { value: "Someone to talk to", label: "Someone to talk to" },
      { value: "I'm not sure yet", label: "I'm not sure yet" },
      { value: "I'm good for now", label: "I'm good for now" },
    ],
  },
  {
    id: "leadership_request",
    stepId: "leadership",
    stepLabel: "Follow-up",
    prompt: "Would you like someone from the leadership team to reach out?",
    description:
      "You can ask for a private follow-up and share anything you would like the team to know.",
    options: [
      { value: "Yes, please", label: "Yes, please" },
      { value: "Not right now", label: "Not right now" },
    ],
  },
];

export type ReflectionAnswers = {
  emotional_state?: string;
  headspace?: string;
  immediate_support?: string;
  leadership_request?: string;
};

const MOOD_SCORE_BY_EMOTION: Record<string, number> = {
  Good: 4,
  Okay: 3,
  Stretched: 2,
  Overwhelmed: 1,
  "Hard to say": 3,
};

const WORKLOAD_SCORE_BY_HEADSPACE: Record<string, number> = {
  "I'm good today": 1,
  "Something else": 2,
  "Something outside work": 3,
  "Unclear priorities": 3,
  "A conversation or team issue": 3,
  "Workload or deadlines": 4,
};

/**
 * Maps the four reflection answers into the existing check_ins payload.
 * The text answers stay in JSONB; mood/workload remain numeric score inputs
 * for the existing sentiment calculation and signal rules.
 */
export function mapReflectionToCheckInPayload(params: {
  answers: Required<ReflectionAnswers>;
  leadershipMessageText: string;
}) {
  const { answers, leadershipMessageText } = params;
  const trimmedLeadershipMessage = leadershipMessageText.trim();

  const mood = MOOD_SCORE_BY_EMOTION[answers.emotional_state] ?? 3;
  let workload = WORKLOAD_SCORE_BY_HEADSPACE[answers.headspace] ?? 3;
  if (
    answers.emotional_state === "Overwhelmed" &&
    answers.headspace === "Workload or deadlines"
  ) {
    workload = 5;
  }

  const requestedSupport = answers.leadership_request === "Yes, please";
  const answersPayload: Record<string, unknown> = {
    emotional_state: answers.emotional_state,
    headspace: answers.headspace,
    immediate_support: answers.immediate_support,
    leadership_request: answers.leadership_request,
  };

  if (requestedSupport) {
    answersPayload.leadership_message = trimmedLeadershipMessage || null;
  }

  return {
    mood,
    workload,
    requestedSupport,
    answers: answersPayload,
    leadershipMessage: requestedSupport ? trimmedLeadershipMessage || null : null,
  };
}

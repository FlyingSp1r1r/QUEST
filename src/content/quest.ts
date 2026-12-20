// The Quest: Sacred Tierra's own map. Lighter, then stronger, then open.
export type Body = "physical" | "emotional" | "mental" | "spiritual";

export interface QuestTask {
  id: string;
  title: string;
  description: string;
  points: number;
  body: Body;
  reading?: string; // library slug
  needsReflection?: boolean;
}

export interface Level {
  n: number;
  stage: StageId;
  title: string;
  subtitle: string;
  intention: string;
  sealedBy: string; // who opens the gate to the next level
  tasks: QuestTask[];
}

export type StageId = "mirror" | "unburdening" | "vessel" | "door";

export const STAGES: { id: StageId; name: string; line: string; levels: number[] }[] = [
  { id: "mirror", name: "The Mirror", line: "Seeing clearly", levels: [1, 2, 3] },
  { id: "unburdening", name: "The Unburdening", line: "Setting down what you carry", levels: [4, 5, 6] },
  { id: "vessel", name: "The Vessel", line: "Becoming strong enough to hold more", levels: [7, 8, 9] },
  { id: "door", name: "The Sealed Door", line: "Opened only by the Council", levels: [10] },
];

export const BODIES: { id: Body; name: string; glyph: string }[] = [
  { id: "physical", name: "Physical", glyph: "◼" },
  { id: "emotional", name: "Emotional", glyph: "◆" },
  { id: "mental", name: "Mental", glyph: "▲" },
  { id: "spiritual", name: "Spiritual", glyph: "●" },
];

export const LEVELS: Level[] = [
  {
    n: 1, stage: "mirror", title: "The Invitation", subtitle: "Say yes to the journey",
    intention: "Arrive honestly. Name why you are here.",
    sealedBy: "Your Lead Guide",
    tasks: [
      { id: "1-why", title: "Write your why", description: "In a few lines, write what you have, and what is still missing.", points: 50, body: "spiritual", needsReflection: true },
      { id: "1-intake", title: "Complete the intake call", description: "A first conversation with your Lead Guide.", points: 80, body: "emotional" },
      { id: "1-morning", title: "Seven quiet mornings", description: "Ten minutes of silence before your phone, for seven days.", points: 70, body: "mental" },
      { id: "1-read", title: "Read: Know Thyself", description: "The oldest instruction in the West, and the first one of the Quest.", points: 30, body: "spiritual", reading: "delphic-maxims" },
    ],
  },
  {
    n: 2, stage: "mirror", title: "The Inventory", subtitle: "What the body knows",
    intention: "See where you stand, without judgement.",
    sealedBy: "Your physician",
    tasks: [
      { id: "2-screen", title: "Medical screening", description: "Bloodwork and a consultation with our physician. The traffic light is green, amber or not now.", points: 120, body: "physical" },
      { id: "2-sleep", title: "Two weeks of sleep data", description: "Wear your ring every night and let the numbers speak.", points: 60, body: "physical" },
      { id: "2-substances", title: "The honest list", description: "List everything you take to change how you feel: drinks, pills, screens, work.", points: 80, body: "emotional", needsReflection: true },
      { id: "2-read", title: "Read: The Emerald Tablet", description: "As above, so below. The body is the first laboratory.", points: 30, body: "spiritual", reading: "emerald-tablet" },
    ],
  },
  {
    n: 3, stage: "mirror", title: "The Honest Mirror", subtitle: "Your story, told once, fully",
    intention: "Meet the pattern behind the pattern.",
    sealedBy: "Your therapist",
    tasks: [
      { id: "3-timeline", title: "Draw your life line", description: "The peaks, the falls, and the moments you left yourself.", points: 90, body: "emotional", needsReflection: true },
      { id: "3-session", title: "Two sessions with your therapist", description: "Bring the life line. Say the things you usually skip.", points: 120, body: "emotional" },
      { id: "3-dream", title: "Keep a dream journal for 14 days", description: "Write on waking, before the day erases it.", points: 70, body: "spiritual" },
      { id: "3-read", title: "Read: The Seven Principles", description: "A map of the mind as the Hermetic tradition sees it.", points: 30, body: "mental", reading: "seven-principles" },
    ],
  },
  {
    n: 4, stage: "unburdening", title: "The Great Cleanse", subtitle: "Lighter, first",
    intention: "Clear the body so the rest can move.",
    sealedBy: "Your physician",
    tasks: [
      { id: "4-gut", title: "21 days of clean eating", description: "Our protocol for the gut and the liver, with check-ins from your practitioner.", points: 150, body: "physical" },
      { id: "4-alcohol", title: "Thirty days without alcohol", description: "Not as punishment. As an experiment in clarity.", points: 150, body: "physical" },
      { id: "4-attention", title: "Attention hygiene", description: "No screens in the bedroom. Notifications off after 9 pm.", points: 80, body: "mental" },
      { id: "4-voice", title: "Voice note to your Guide", description: "One minute: what is leaving you, and what is it taking with it?", points: 40, body: "emotional", needsReflection: true },
    ],
  },
  {
    n: 5, stage: "unburdening", title: "Setting Down", subtitle: "What you carry, you can put down",
    intention: "Release what is not yours to hold.",
    sealedBy: "Your Lead Guide",
    tasks: [
      { id: "5-breath", title: "Alchemy Breathwork, first session", description: "A guided session with your Lead Guide.", points: 150, body: "emotional" },
      { id: "5-letters", title: "Three unsent letters", description: "To someone you resent, someone you miss, and your younger self.", points: 100, body: "emotional", needsReflection: true },
      { id: "5-nature", title: "A day in nature, alone", description: "No phone. One notebook. Come back with one sentence.", points: 90, body: "spiritual" },
      { id: "5-read", title: "Read: The Way that can be told", description: "Lao Tzu on letting go of the need to grasp.", points: 30, body: "spiritual", reading: "tao-te-ching" },
    ],
  },
  {
    n: 6, stage: "unburdening", title: "The Forgiving", subtitle: "Closing old doors",
    intention: "Make peace with the past so it stops steering.",
    sealedBy: "Your therapist",
    tasks: [
      { id: "6-repair", title: "One act of repair", description: "Make one amends that you have postponed for years.", points: 140, body: "emotional", needsReflection: true },
      { id: "6-session", title: "Integration session", description: "Go through the Unburdening with your therapist.", points: 120, body: "mental" },
      { id: "6-fast", title: "A 24-hour fast", description: "With your physician's green light only.", points: 100, body: "physical" },
      { id: "6-read", title: "Read: Meditations", description: "Marcus Aurelius on what is, and is not, in our power.", points: 30, body: "mental", reading: "meditations" },
    ],
  },
  {
    n: 7, stage: "vessel", title: "The Breath", subtitle: "Stronger, then",
    intention: "Learn to stay present when intensity rises.",
    sealedBy: "Your Lead Guide",
    tasks: [
      { id: "7-daily", title: "21 days of breath practice", description: "Twelve minutes a day, guided in the app.", points: 150, body: "physical" },
      { id: "7-cold", title: "Cold exposure, 14 days", description: "Ninety seconds, breathing slow. The mind learns it can stay.", points: 120, body: "physical" },
      { id: "7-hrv", title: "Raise your Attunement", description: "Hold your weekly Attunement score above 70 for two weeks.", points: 120, body: "mental" },
      { id: "7-reflect", title: "When did you stay?", description: "Describe one moment this week when you stayed with discomfort.", points: 40, body: "emotional", needsReflection: true },
    ],
  },
  {
    n: 8, stage: "vessel", title: "The Strength", subtitle: "A body that can hold",
    intention: "Build a nervous system that holds more without breaking.",
    sealedBy: "Your physician",
    tasks: [
      { id: "8-train", title: "Strength training, 3x a week", description: "Four weeks with your practitioner's programme.", points: 160, body: "physical" },
      { id: "8-silence", title: "A half-day silent retreat", description: "With the Circle, guided by a Lead Guide.", points: 140, body: "spiritual" },
      { id: "8-review", title: "Medical review", description: "Second bloodwork and a consultation.", points: 120, body: "physical" },
      { id: "8-read", title: "Read: The Emerald Tablet, again", description: "Read it a second time. What changed is you.", points: 30, body: "spiritual", reading: "emerald-tablet" },
    ],
  },
  {
    n: 9, stage: "vessel", title: "The Vow", subtitle: "Choosing it, fully",
    intention: "Say, in your own words, what you are ready to receive.",
    sealedBy: "The Council",
    tasks: [
      { id: "9-intention", title: "Write your intention", description: "One page. Your Lead Guide will read it with you.", points: 120, body: "spiritual", needsReflection: true },
      { id: "9-council", title: "Meet the Council", description: "A call with both Lead Guides and the Medical Director.", points: 150, body: "emotional" },
      { id: "9-consent", title: "Final screening and consent", description: "The last medical confirmation and your informed consent.", points: 150, body: "physical" },
      { id: "9-key", title: "Think of someone", description: "Who in your life is also ready? You may hold a Key for them.", points: 30, body: "emotional" },
    ],
  },
  {
    n: 10, stage: "door", title: "The Sealed Door", subtitle: "A door that only the Council can open",
    intention: "Wait. When the door opens, you will know.",
    sealedBy: "The Council",
    tasks: [],
  },
];

export const levelOf = (n: number) => LEVELS.find((l) => l.n === n)!;
export const allTasks = LEVELS.flatMap((l) => l.tasks.map((t) => ({ ...t, level: l.n })));

export const MODULES = [
  { id: "quest", name: "The Quest", line: "Ten levels, from the Mirror to the Sealed Door, with your guides beside you." },
  { id: "library", name: "The Library", line: "Rare Hermetic, alchemical and contemplative texts, in a calm reader." },
  { id: "oracle", name: "The Oracle", line: "Ask a question. The answer is drawn from the Library, with its sources." },
  { id: "journal", name: "The Journal", line: "Dreams, reflections and gratitude, kept private." },
  { id: "attunement", name: "Attunement", line: "A daily check-in on your Four Bodies, and how they move over time." },
  { id: "circle", name: "The Circle of Keys", line: "Invite someone you love. Gifts, never commissions." },
] as const;

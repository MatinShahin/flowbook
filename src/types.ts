export type NodeKind = 'actor' | 'service' | 'model' | 'tool' | 'store' | 'queue' | 'external';
export type FlowKind = 'request' | 'response' | 'data' | 'error';
export type Level = 'beginner' | 'intermediate' | 'advanced';
export type Tone = 'good' | 'bad' | 'neutral';

/** Scene stages shown in the stepper. Any other string is allowed and shown as-is. */
export type Phase = 'scenario' | 'idea' | 'how' | 'action' | 'techniques' | 'watch-out' | 'recap' | (string & {});

/** A box on the diagram. x/y are the centre, in an 800×450 viewBox. */
export interface LessonNode {
  id: string;
  label: string;
  sub?: string;
  icon?: string;
  kind?: NodeKind;
  x: number;
  y: number;
  w?: number;
  h?: number;
  /** Illustration to draw (person, robot, server, database…). Default: chosen from the icon. "box" forces a plain box. */
  figure?: string;
}

/** A static connection drawn between two nodes. */
export interface LessonEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

/** A message that travels along an edge during a step. */
export interface Flow {
  from: string;
  to: string;
  label?: string;
  kind?: FlowKind;
}

/** A metric card value. A plain string is shown with a neutral tone. */
export type MetricValue = string | { value: string; tone?: Tone };

export interface MetricDef {
  id: string;
  label: string;
}

/** A named area drawn behind a group of nodes, such as "Your VNet" or "Trust boundary". */
export interface LessonZone {
  label: string;
  /** Node ids inside the zone. The zone is drawn around them. */
  nodes: string[];
  tone?: ZoneTone;
}
export type ZoneTone = 'blue' | 'green' | 'amber' | 'violet' | 'rose' | 'slate';

/** A small data panel pinned to the diagram for one scene: numbers, bars or a few lines of code. */
export interface SceneCard {
  title: string;
  /** Up to 5 rows. bar (0 to 1) draws a proportional bar; tone colours the value. */
  rows?: { label: string; value: string; bar?: number; tone?: Tone }[];
  /** Up to 4 short lines shown in a monospace font (code, a formula, a log line). */
  lines?: string[];
}

export interface StepContent {
  title: string;
  /** Read aloud. Wrap words in **double asterisks** to bold them on screen. */
  narration: string;
  /** Short subtitle shown over the diagram. Defaults to the title. */
  caption?: string;
  /** Callout under the narration. Supports **bold**. */
  keyIdea?: string;
  /** Nodes to emphasise. Defaults to every node touched by this step's flows. */
  highlight?: string[];
  /** Played in order. */
  flows?: Flow[];
  /** New values for the lesson's metric cards. Values carry forward to later steps. */
  metrics?: Record<string, MetricValue>;
  /** Change a node's label and/or sub-text from this step on (e.g. array values, distances). */
  nodeText?: Record<string, { label?: string; sub?: string }>;
  /** A practical tip, shown in a green box. Supports **bold**. */
  tip?: string;
  /** A pitfall to avoid, shown in an amber box. Supports **bold**. */
  watchOut?: string;
  /** "What changed in this scene" bullets. Default: worked out from flows, metrics and node text. */
  changes?: string[];
  /** A second, deeper paragraph shown in the Explain panel (not read aloud). Supports **bold**. */
  detail?: string;
  /** A real-world note, e.g. { label: 'On Azure', text: '…' } or { label: 'In production', … }. */
  practice?: { label: string; text: string };
  /** A data card pinned to the diagram for this scene. */
  card?: SceneCard;
  /** A "predict what happens next" question asked before this scene plays. Default: generated from the diagram for a few scenes. */
  predict?: { question: string; options: string[]; answer: number; explain?: string };
}

export interface Step extends StepContent {
  phase?: Phase;
  /** Per-mode overrides, keyed by mode id ("one story, two endings"). */
  variants?: Record<string, Partial<StepContent>>;
}

export interface LessonMode {
  id: string;
  label: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  track: string;
  order?: number;
  summary: string;
  level: Level;
  minutes: number;
  tags?: string[];
  /** "In this lesson you will…" bullet points. */
  objectives?: string[];
  /** Metric cards shown above the diagram. */
  metrics?: MetricDef[];
  /** What carries messages along edges: a dot (default), a walking courier, or a little robot. */
  carrier?: 'dot' | 'courier' | 'robot';
  /** Alternate versions of the story. The first is the default. */
  modes?: LessonMode[];
  nodes: LessonNode[];
  edges: LessonEdge[];
  /** Named areas drawn behind groups of nodes. */
  zones?: LessonZone[];
  steps: Step[];
  quiz?: QuizQuestion[];
  /** Bullets for the "Takeaways" box on the last scene. Default: the lesson's key ideas. */
  takeaways?: string[];
  /** Further reading: primary sources (RFCs, official docs, original papers). */
  references?: { title: string; url: string; publisher?: string }[];
  /** When the lesson was last updated, YYYY-MM-DD. */
  updated?: string;
  /** People who reviewed the lesson for accuracy. */
  reviewedBy?: string[];
  /** True when recorded narration exists at public/audio/<id>/<scene>.mp3. */
  audio?: boolean;
}

/** What the app knows about a lesson before it is opened (see the lesson-index plugin in vite.config.ts). */
export type LessonMeta = Omit<Lesson, 'nodes' | 'edges' | 'steps' | 'metrics' | 'modes'> & {
  steps: { title: string; phase?: Phase }[];
  /** Labels of the alternate versions ("one story, two endings"). */
  modeLabels: string[];
};

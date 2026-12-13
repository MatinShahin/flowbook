// Which illustration a node gets, and how much room it takes on the canvas.
// Plain JS so the validator (Node) and the app (browser) share one source of truth.

export const FIGURES = ['person', 'group', 'robot', 'chip', 'server', 'laptop', 'phone', 'database', 'globe', 'cloud', 'shield', 'queue', 'vault', 'doc', 'cube'];

const BY_ICON = [
  ['person', ['👤', '👩', '🧑', '👨', '👩‍💻', '🧑‍💻', '👷', '🙋', '🕵️', '🧑‍💼', '🧑‍🔧', '🧑‍🚒', '👩‍🍳', '👨‍🍳', '🧳', '💼', '🎤', '🧑‍🏫', '👩‍⚕️']],
  ['group', ['👥', '🧑‍🤝‍🧑']],
  ['robot', ['🤖']],
  ['chip', ['🧠', '🐘', '🐇', '✨']],
  ['server', ['🖥️', '⚙️', '🏢', '🏗️', '🔁', '🔄', '🚦', '🚪', '⚖️', '🗓️', '💬', '🛒', '🔌']],
  ['laptop', ['💻', '⌨️']],
  ['phone', ['📱']],
  ['database', ['🗄️', '🗃️', '📀', '💾', '⚡', '🧊', '🧱', '🪣']],
  ['globe', ['🌐', '🌍', '🌎', '🌏']],
  ['cloud', ['☁️']],
  ['shield', ['🛡️', '✅']],
  ['queue', ['📨', '📮', '📣', '🔔', '📌', '📤']],
  ['vault', ['🔐', '🔑', '🗝️', '🏛️']],
  ['doc', ['📄', '📚', '📂', '📒', '📘', '📗', '📙', '🗂️', '📋', '🧾', '📜', '📝', '📐']],
];
const ICON_TO_FIGURE = new Map(BY_ICON.flatMap(([f, icons]) => icons.map((i) => [i, f])));

/**
 * The figure a node is drawn as, or null for a plain box.
 * `node.figure` wins ("box" forces a box); otherwise any node with an icon becomes a figure.
 */
export function figureFor(node) {
  if (node.figure === 'box') return null;
  if (node.figure && FIGURES.includes(node.figure)) return node.figure;
  if (!node.icon) return null;
  const byIcon = ICON_TO_FIGURE.get(node.icon);
  if (byIcon === 'person' || byIcon === 'group') return byIcon;
  // anything called an agent, bot or assistant is drawn as a robot
  if (/\b(agent|bot|assistant)\b/i.test(node.label ?? '') && !/runtime/i.test(node.label ?? '')) return 'robot';
  return byIcon ?? 'cube';
}

/** Art (drawn at SCALE) occupies about y−48…y+33 around the node centre; label and sub sit below, to y+66. */
export const FIG = { scale: 1.2, top: 48, bottom: 66, artHalfW: 40, edgeR: 46, labelY: 50, subY: 63 };

/** Approximate footprint (a box) used for layout checks: art plus label. */
export function figureBox(node) {
  const longest = Math.max((node.label ?? '').length * 7.6, (node.sub ?? '').length * 5.6);
  const w = Math.min(200, Math.max(84, longest + 10));
  const h = FIG.top + FIG.bottom;
  return { cx: node.x, cy: node.y + (FIG.bottom - FIG.top) / 2, w, h };
}

/** The visible frame around the 800×450 canvas (a little margin so figure labels can sit near the edges). */
export const FRAME = { x: -30, y: -17, w: 860, h: 484 };

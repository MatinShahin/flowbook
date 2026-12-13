// Branding and project settings. Change these after you fork / rename the project.
export const APP_NAME = 'Flowbook';
/**
 * The site root, worked out from where the app's script was loaded, so files in public/ resolve
 * correctly from nested pages such as /lessons/<id>/ (the built script lives in /assets/).
 */
export const ASSET_BASE = new URL(import.meta.env?.DEV ? '/' : '../', import.meta.url).href;
export const REPO_URL = 'https://github.com/MatinShahin/flowbook';
/** Where the site is published, with a trailing slash. Used for canonical links, the sitemap and share previews. */
export const SITE_URL = 'https://flowbook-learn.vercel.app/';
/** Your LinkedIn profile, shown on the About page and in the footer. Leave empty to hide it. */
export const GITHUB_PROFILE_URL = 'https://github.com/MatinShahin';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/matinshahin/';

export const BRAND = {
  name: 'AI Innovators',
  /** Files in /public/brand. */
  logoLight: `${ASSET_BASE}brand/logo-full-900.png`,
  logoDark: `${ASSET_BASE}brand/logo-full-900-dark.png`,
  mark: `${ASSET_BASE}brand/logo-mark.png`,
};

export const DEVELOPER = 'Matin Shahin';

// Curriculum order of tracks on the home page. Tracks not listed here appear after these, A–Z.
export const TRACK_ORDER = [
  'Machine Learning',
  'LLM Foundations',
  'AI Agents',
  'Advanced AI',
  'AI Quality & Safety',
  'System Design',
  'Networking & APIs',
  'Identity & Security',
  'Cybersecurity',
  'Architecture & Patterns',
  'DevOps',
  'Cloud (Azure)',
  'AIOps & MLOps',
  'Data Engineering',
  'Forward Deployed Engineering',
  'AI Product & Strategy',
  'Algorithms',
  'SDLC & ADLC',
  'Project Management',
  'Stories',
];

/** Icon shown on each track's tile on the welcome page. */
/** Colourful emoji for the learning-path cards on the home page. */
export const TRACK_EMOJI: Record<string, string> = {
  'Machine Learning': '📈',
  'LLM Foundations': '🧠',
  'AI Agents': '🤖',
  'Advanced AI': '🚀',
  'AI Quality & Safety': '🧪',
  'System Design': '🏗️',
  'Networking & APIs': '🌐',
  'Identity & Security': '🔐',
  Cybersecurity: '🛡️',
  'Architecture & Patterns': '🧱',
  DevOps: '⚙️',
  'Cloud (Azure)': '☁️',
  'AIOps & MLOps': '📡',
  'Data Engineering': '🛢️',
  'Forward Deployed Engineering': '🧭',
  'AI Product & Strategy': '🎯',
  Algorithms: '🧮',
  'SDLC & ADLC': '🔁',
  'Project Management': '📋',
  Stories: '📖',
};

/** Line icons for each learning path, used in headings and the course outline. */
export const TRACK_ICONS: Record<string, string> = {
  'Machine Learning': 'chart',
  'LLM Foundations': 'brain',
  'AI Agents': 'bot',
  'Advanced AI': 'rocket',
  'AI Quality & Safety': 'shieldCheck',
  'System Design': 'building',
  'Networking & APIs': 'globe',
  'Identity & Security': 'lock',
  Cybersecurity: 'shield',
  'Architecture & Patterns': 'layers',
  DevOps: 'gear',
  'Cloud (Azure)': 'cloud',
  'AIOps & MLOps': 'activity',
  'Data Engineering': 'database',
  'Forward Deployed Engineering': 'compass',
  'AI Product & Strategy': 'target',
  Algorithms: 'calculator',
  'SDLC & ADLC': 'repeat',
  'Project Management': 'calendar',
  Stories: 'book',
};

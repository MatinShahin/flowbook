// Flowbook's own line-icon set: 24 × 24 grid, 1.8 stroke, round caps and joins, coloured with
// currentColor so they follow the theme. Drawn for this project; no icon font or library.

const F = 'fill="currentColor" stroke="none"';
const P: Record<string, string> = {
  // navigation and chrome
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  book: '<path d="M5 19V5a2 2 0 0 1 2-2h12v14H7a2 2 0 0 0-2 2 2 2 0 0 0 2 2h12"/><path d="M9 7h6"/>',
  blueprint: '<rect x="3" y="3.5" width="7" height="6" rx="1.5"/><rect x="14" y="3.5" width="7" height="6" rx="1.5"/><rect x="14" y="14.5" width="7" height="6" rx="1.5"/><path d="M10 6.5h4"/><path d="M6.5 9.5v6a2 2 0 0 0 2 2H14"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  back: '<path d="m15 6-6 6 6 6"/>',
  glossary: '<path d="M3.5 18 7.5 6l4 12"/><path d="M5 14h5"/><path d="M14.5 8h6M14.5 12h6M14.5 16h6"/>',
  target: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" ${F}/>`,
  award: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.3 7 21l5-2.8 5 2.8-1.5-7.7"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2l-5.8 5.8a1.8 1.8 0 0 0 2.5 2.5l5.8-5.8a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.3-.3-2.4z"/>',
  keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M7 14h10"/>',
  palette: `<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11.5" r="1.2" ${F}/><circle cx="10" cy="7.5" r="1.2" ${F}/><circle cx="14.5" cy="7.5" r="1.2" ${F}/>`,
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  contrast: `<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" ${F}/>`,
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2v.1h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  play: `<path d="M7.5 4.8v14.4a.8.8 0 0 0 1.2.7l11.1-7.2a.8.8 0 0 0 0-1.4L8.7 4.1a.8.8 0 0 0-1.2.7z" ${F}/>`,
  pause: `<rect x="6" y="4.5" width="4" height="15" rx="1" ${F}/><rect x="14" y="4.5" width="4" height="15" rx="1" ${F}/>`,
  replay: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 3.5v5h5"/>',
  volume: '<path d="M11 5 6.5 9H3.5v6h3l4.5 4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18.5 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M11 5 6.5 9H3.5v6h3l4.5 4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  maximize: '<path d="M8.5 3.5h-5v5M15.5 3.5h5v5M20.5 15.5v5h-5M3.5 15.5v5h5"/>',
  cube: '<path d="M12 2.5 3.5 7v10l8.5 4.5 8.5-4.5V7z"/><path d="M3.5 7 12 11.5 20.5 7M12 11.5v10"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  download: '<path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5M4 19.5h16"/>',
  upload: '<path d="M12 14.5v-11M7.5 8 12 3.5 16.5 8M4 19.5h16"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  star: '<path d="M12 3.2l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.2 6-.9z"/>',
  flame: '<path d="M12 21.5c-4 0-7-2.6-7-6.4 0-3.4 2.5-5.4 3.8-7.8.4 1.8 1.2 2.9 2.5 3.6.3-3 1.6-5.6 4-7.3-.2 3 1.2 4.8 2.6 6.6 1.1 1.4 1.6 2.8 1.6 4.9 0 3.8-3.1 6.4-7.5 6.4z"/>',
  zap: '<path d="M13 2.5 4.5 14H11l-1 7.5L18.5 10H12z"/>',
  trophy: '<path d="M8 21h8M12 16.5V21M7 3.5h10V9a5 5 0 0 1-10 0z"/><path d="M7 5.5H4.5a3 3 0 0 0 3 4.4M17 5.5h2.5a3 3 0 0 1-3 4.4"/>',
  puzzle: '<path d="M10 4.5a2 2 0 1 1 4 0V6h4v4h-1.5a2 2 0 1 0 0 4H18v4h-4v-1.5a2 2 0 1 0-4 0V18H6v-4h1.5a2 2 0 1 0 0-4H6V6h4z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  printer: '<path d="M7 9V3.5h10V9"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 15.5l-5-5L6.5 20"/>',
  megaphone: '<path d="M4 9.5h3.5L16 5v14l-8.5-4.5H4z"/><path d="M7.5 14.5 9 20h2.5M19 10v4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7.5 4v16M16.5 4v16M3 9h4.5M16.5 9H21M3 15h4.5M16.5 15H21"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.5-2.4 1a7.5 7.5 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5A7.5 7.5 0 0 0 7 6.5l-2.4-1-2 3.5 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.5 2.4-1a7.5 7.5 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.5 7.5 0 0 0 2.6-1.5l2.4 1 2-3.5z"/>',
  flag: '<path d="M5 21V4M5 4h11.5l-2 4 2 4H5"/>',
  layers: '<path d="M12 3 2.5 8 12 13l9.5-5z"/><path d="M2.5 12.5 12 17.5l9.5-5M2.5 16.5 12 21.5l9.5-5"/>',
  pin: '<path d="M12 21v-6M8 3h8l-1 6 3 3v3H6v-3l3-3z"/>',
  next: '<path d="M5.5 5.5 15 12l-9.5 6.5z"/><path d="M18.5 5v14"/>',
  alert: '<path d="M10.3 4 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>',
  toolbox: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18M10 13v2h4v-2"/>',
  rocket: '<path d="M14.5 4.5c2-2 5.5-1.5 5.5-1.5s.5 3.5-1.5 5.5L12 15l-3-3z"/><path d="M9 12 5.5 11 8 8h4M12 15l1 3.5 3-2.5v-4M5.5 15c-1 1-1.5 4-1.5 4s3-.5 4-1.5"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h4"/>',
  repeat: '<path d="M17 2.5l3 3-3 3M4 11V9.5a4 4 0 0 1 4-4h12M7 21.5l-3-3 3-3M20 13v1.5a4 4 0 0 1-4 4H4"/>',
  calculator: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7v3h-7zM8.5 14h.01M12 14h.01M15.5 14h.01M8.5 17.5h.01M12 17.5h.01M15.5 17.5h.01"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  shieldCheck: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
  cloud: '<path d="M7 19h10a4.5 4.5 0 0 0 .6-9A6 6 0 0 0 6.1 9.6 4.7 4.7 0 0 0 7 19z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  brain: '<path d="M12 5.5A3 3 0 0 0 6.2 6 3 3 0 0 0 4.5 11a3 3 0 0 0 1 5 3 3 0 0 0 5.5 2.5c.6-.4 1-1 1-1.8z"/><path d="M12 5.5A3 3 0 0 1 17.8 6a3 3 0 0 1 1.7 5 3 3 0 0 1-1 5 3 3 0 0 1-5.5 2.5c-.6-.4-1-1-1-1.8z"/><path d="M12 5.5v12.2"/>',
  bot: `<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4.5V8M9.5 16h5M2.5 12.5v2.5M21.5 12.5v2.5"/><circle cx="12" cy="3.5" r="1"/><circle cx="9" cy="12.5" r="1.2" ${F}/><circle cx="15" cy="12.5" r="1.2" ${F}/>`,
  building: '<path d="M4 21V5.5L12 3v18M12 9h7.5v12M2.5 21h19M8 8h.01M8 12h.01M8 16h.01M16 13h.01M16 17h.01"/>',
  activity: '<path d="M3 12h4l3-7.5 4 15 3-7.5h4"/>',
  antenna: '<circle cx="12" cy="10" r="1.6"/><path d="M12 11.6V21M8.5 6.5a5 5 0 0 0 0 7M15.5 6.5a5 5 0 0 1 0 7M5.6 3.6a9 9 0 0 0 0 12.8M18.4 3.6a9 9 0 0 1 0 12.8"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  plug: '<path d="M9 2.5v4M15 2.5v4M6 6.5h12v4a6 6 0 0 1-12 0zM12 16.5v5"/>',
  server: '<rect x="4" y="3.5" width="16" height="7" rx="2"/><rect x="4" y="13.5" width="16" height="7" rx="2"/><path d="M8 7h.01M8 17h.01M12 7h4M12 17h4"/>',
  database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20.5a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.2a6.5 6.5 0 0 1 3.5 6.3"/>',
  package: '<path d="M12 2.5 3.5 7v10l8.5 4.5 8.5-4.5V7z"/><path d="M3.5 7 12 11.5 20.5 7M12 11.5v10M7.8 4.8l8.4 4.5"/>',
  scale: '<path d="M12 3v18M7.5 21h9M5 7h14M5 7l-2.8 6a2.8 2.8 0 0 0 5.6 0zM19 7l-2.8 6a2.8 2.8 0 0 0 5.6 0z"/>',
  door: '<path d="M5.5 21V4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v17M3 21h18M15 12h.01"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
  file: '<path d="M14 3H6.5a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V7.5z"/><path d="M14 3v4.5h4.5M9 13h6M9 17h6"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2.5 19h19l-2-4h-15z"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2 20 3M16 7l3 3M13.5 9.5l2 2"/>',
  chart: '<path d="M4 20V11M10 20V4M16 20v-7M2.5 20h19"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  flask: '<path d="M9 3h6M10 3v6L4.6 18.8A1.5 1.5 0 0 0 5.9 21h12.2a1.5 1.5 0 0 0 1.3-2.2L14 9V3M7 15h10"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  cart: '<path d="M3 4h2l2.4 11h10.2L20 8H6.3"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
  leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 14.5-14 14.5M5 19l7-7"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  send: '<path d="M21.5 2.5 10.5 13.5M21.5 2.5l-7 19-4-8-8-4z"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  hash: '<path d="M5 9h15M4 15h15M10 3 8 21M16 3l-2 18"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12.5 15H17"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
  list: '<path d="M8.5 6h12M8.5 12h12M8.5 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  traffic: `<rect x="8" y="2.5" width="8" height="19" rx="3"/><circle cx="12" cy="7" r="1.4" ${F}/><circle cx="12" cy="12" r="1.4" ${F}/><circle cx="12" cy="17" r="1.4" ${F}/>`,
  truck: '<path d="M2.5 6h11v10h-11zM13.5 9h4l3 3.5V16h-7"/><circle cx="6.5" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  scissors: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 7.6 20 19M8 16.4 20 5"/>',
  dice: `<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" ${F}/><circle cx="15" cy="15" r="1.2" ${F}/><circle cx="12" cy="12" r="1.2" ${F}/>`,
  sparkle: '<path d="M12 3.5c.5 4.3 2.2 6 6.5 6.5-4.3.5-6 2.2-6.5 6.5-.5-4.3-2.2-6-6.5-6.5 4.3-.5 6-2.2 6.5-6.5zM18.5 15.5c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5z"/>',
  ruler: '<path d="M3.5 16.5 16.5 3.5l4 4-13 13z"/><path d="M7.5 12.5l2 2M10.5 9.5l2 2M13.5 6.5l2 2"/>',
  seedling: '<path d="M12 21v-8M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-3.5 2.5-6 6.5-6 0 3.5-2.5 6-6.5 6z"/>',
  mountain: '<path d="M2.5 20 9 8l4 7 2.5-4L21.5 20z"/>',
  wave: '<path d="M2.5 9c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.8-2 2.4 2 4.7 2M2.5 15c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.8-2 2.4 2 4.7 2"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M3 12.5h18"/>',
  medal: '<path d="M7.5 3h3l1.5 5 1.5-5h3l-2.5 7"/><circle cx="12" cy="15" r="5.5"/><path d="M12 12.5v5"/>',
  stethoscope: '<path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v2.5a4.5 4.5 0 0 0 9 0V13"/><circle cx="19" cy="11" r="2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5h.01"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  fit: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><circle cx="12" cy="12" r="2.5"/>',
  arrowRight: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19.5 12h-15M10.5 6l-6 6 6 6"/>',
  pencil: '<path d="M16.5 3.5l4 4L8 20H4v-4z"/><path d="M14 6l4 4"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7v10M18 10c0 4-6 3-11.2 7"/>',
  feedback: '<path d="M4 5h16v11H9l-5 4z"/><path d="M9 11.5l4.5-4.5 1.5 1.5L10.5 13H9z"/>',
  star2: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  linkedin: `<rect x="3" y="3" width="18" height="18" rx="3" ${F}/><path d="M8 10.5v6M8 7.5h.01M11.5 16.5v-6M11.5 13c0-1.6 1-2.6 2.4-2.6 1.4 0 2.1 1 2.1 2.6v3.5" stroke="#fff"/>`,
};

export type IconName = keyof typeof P;
export const ICONS = Object.keys(P) as IconName[];

/** SVG markup for an icon (for innerHTML or for embedding inside another SVG). */
export function iconMarkup(name: string, size = 18) {
  const body = P[name];
  if (!body) return '';
  return `<svg class="ico ico-${name}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

/** An icon as a DOM element. */
export function icon(name: string, size = 18): SVGSVGElement {
  const t = document.createElement('template');
  t.innerHTML = iconMarkup(name, size) || iconMarkup('sparkle', size);
  return t.content.firstElementChild as SVGSVGElement;
}

/** Icon followed by a label, for buttons and headings. */
export const withIcon = (name: string, label: string, size = 18): (Node | string)[] => [icon(name, size), label];

// Lesson files describe nodes with an emoji; these become line icons on the figures.
const EMOJI: Record<string, string> = {
  '🖥️': 'server', '🗄️': 'database', '👤': 'user', '⚙️': 'gear', '🧠': 'brain', '🤖': 'bot', '👥': 'users', '📦': 'package',
  '🌐': 'globe', '⚖️': 'scale', '🚪': 'door', '🧾': 'receipt', '🧑': 'user', '🙋': 'user', '🛡️': 'shield', '💳': 'card',
  '📡': 'antenna', '📋': 'clipboard', '📚': 'book', '💬': 'chat', '📜': 'file', '📱': 'phone', '👩‍💻': 'laptop', '🚀': 'rocket',
  '💻': 'laptop', '⚡': 'zap', '📒': 'book', '🧑‍💼': 'briefcase', '🕵️': 'eye', '🛠️': 'wrench', '🛠': 'wrench', '🔢': 'hash', '📨': 'send',
  '🌍': 'globe', '🌿': 'leaf', '🧭': 'compass', '🛒': 'cart', '🏛️': 'building', '🔌': 'plug', '📈': 'chart', '🔁': 'repeat',
  '🗓️': 'calendar', '🧪': 'flask', '🗃️': 'folder', '📝': 'file', '🧑‍💻': 'laptop', '🔑': 'key', '🧊': 'cube', '🗼': 'antenna',
  '☠️': 'alert', '🗂️': 'folder', '🏢': 'building', '👩‍🍳': 'user', '📐': 'ruler', '👩': 'user', '👷': 'user', '🧱': 'layers',
  '☁️': 'cloud', '📇': 'card', '🔍': 'search', '📀': 'database', '🎯': 'target', '🧩': 'puzzle', '✅': 'check', '🐇': 'zap',
  '🐘': 'database', '🚦': 'traffic', '#️⃣': 'hash', '📂': 'folder', '⌨️': 'keyboard', '🔗': 'link', '🧑‍🚒': 'user', '🔐': 'lock',
  '🪣': 'database', '📣': 'megaphone', '🔎': 'search', '📊': 'chart', '✍️': 'pencil', '🚚': 'truck', '🧑‍🤝‍🧑': 'users', '📌': 'pin',
  '👨‍🍳': 'user', '📺': 'laptop', '🔔': 'bell', '📘': 'book', '📗': 'book', '📙': 'book', '🎓': 'award', '💾': 'database',
  '🔒': 'lock', '📤': 'send', '✉️': 'mail', '🌳': 'leaf', '🏷️': 'tag', '🧑‍🏫': 'user', '👑': 'award', '💼': 'briefcase',
  '📏': 'ruler', '✂️': 'scissors', '🎲': 'dice', '🚢': 'truck', '📄': 'file', '🏗️': 'building', '📶': 'antenna', '👩‍💼': 'briefcase',
  '🗝️': 'key', '👁️': 'eye', '🖼️': 'image', '📮': 'mail', '🧑‍🔧': 'wrench', '🔄': 'repeat', '☸️': 'gear', '🏁': 'flag',
  '🎤': 'megaphone', '🪟': 'laptop', '🗑️': 'trash', '🐢': 'clock', '🧳': 'briefcase', '🛎️': 'bell', '🚧': 'alert', '📬': 'mail',
  '⚖': 'scale', '🛡': 'shield', '🗄': 'database',
};

/** The line icon that stands for an emoji, or undefined when there is no good match. */
export function iconFor(emoji?: string): string | undefined {
  if (!emoji) return undefined;
  if (P[emoji]) return emoji;
  return EMOJI[emoji] ?? EMOJI[emoji.replace(/️/g, '')] ?? EMOJI[`${emoji}️`];
}

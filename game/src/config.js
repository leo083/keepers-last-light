// The Keeper's Last Light — every tuning number, colour and line in one place.
// The scene is a fixed 1280x800 logical canvas; the renderer scales it to the window.
export const FIELD = { width: 1280, height: 800 };

export const PALETTE = {
  indigo: '#1b2a4a',
  deepNight: '#101a30',
  teal: '#274b5f',
  seaDark: '#16324a',
  seaLight: '#3d6a80',
  amber: '#f2a541',
  amberDeep: '#c97e1e',
  cream: '#f6e7c8',
  parchment: '#efe0b8',
  parchmentDark: '#d9c48f',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  woodLight: '#8a6238',
  floorDark: '#54371f',
  brass: '#c9a227',
  brassDark: '#8a6d1f',
  coat: '#d9a441',
  coatDark: '#a87c22',
  hair: '#2e2118',
  skin: '#e8b98d',
  ink: '#2b2118',
  muted: '#9aa7b8',
  text: '#f6e7c8',
  lensCold: '#7fa3b8',
  lensHot: '#ffd977',
  matchRed: '#b03a2e',
};

export const FONT_SERIF = 'Georgia, "Times New Roman", serif';
export const FONT_SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const OBJECTIVE = 'Relight the great lamp before the Meridian arrives.';

export const DIALOGUE = {
  opening: 'The light\'s gone out, and the Meridian\'s due before dawn — no ship finds this shore in the dark.',
  lamp: 'The lamp\'s gone cold... but the key\'s still here — Da always hung it by the wick.',
  lampAgain: 'The little lamp stays cold. The great lens is what needs the flame now.',
  chestLocked: 'Locked. The spare matches are in there — and the key\'s not in my pocket.',
  chestOpened: 'Matches. One dry box — that\'s all we ever need.',
  chestAgain: 'The chest stands open, empty but for the smell of salt and cedar.',
  lensCold: 'The lens is cold as the sea. No flame, no light.',
  lensLit: 'Come on... catch... YES. Burn, you beautiful thing — burn!',
  ending: 'There she blows — the Meridian will see us now. The light is lit, and so am I.',
};

// Hotspot rectangles in FIELD coordinates, in the order Tab cycles them.
export const HOTSPOTS = [
  { id: 'lamp', label: 'Brass lamp', x: 438, y: 118, w: 128, h: 196 },
  { id: 'chest', label: 'Sea chest', x: 884, y: 496, w: 292, h: 168 },
  { id: 'lens', label: 'Great lens', x: 548, y: 52, w: 184, h: 212 },
];

export const INVENTORY = {
  key: { id: 'key', name: 'Brass key', hint: 'Unlocks the sea chest' },
  matches: { id: 'matches', name: 'Box of matches', hint: 'Lights the great lens' },
};

export const TITLE = "The Keeper's Last Light";
export const END_TITLE = 'The light is lit.';
export const END_SUB = 'The Meridian will see us now. Thanks for playing — The End';
export const RESTART_HINT = 'Press R to keep the light';

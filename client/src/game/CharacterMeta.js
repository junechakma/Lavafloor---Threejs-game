// CharacterMeta.js — single source of truth for playable characters

export const CHARACTERS = [
  { id: 'dragon',   emoji: '🐉', label: 'Dragon',   color: '#5da683' },
  { id: 'rabbit',   emoji: '🐰', label: 'Rabbit',   color: '#c8b89a' },
  { id: 'panda',    emoji: '🐼', label: 'Panda',    color: '#555555' },
  { id: 'lion',     emoji: '🦁', label: 'Lion',     color: '#e0a83c' },
  { id: 'giraffe',  emoji: '🦒', label: 'Giraffe',  color: '#f5c842' },
  { id: 'fox',      emoji: '🦊', label: 'Fox',      color: '#d05428' },
  { id: 'elephant', emoji: '🐘', label: 'Elephant', color: '#8c8484' },
  { id: 'penguin',  emoji: '🐧', label: 'Penguin',  color: '#4a5870' },
  { id: 'pig',      emoji: '🐷', label: 'Pig',      color: '#e8829a' },
];

/** id → character object */
export const CHARACTER_MAP = Object.fromEntries(CHARACTERS.map(c => [c.id, c]));

/** Get the hex color for a character id, with fallback */
export function charColor(characterId) {
  return CHARACTER_MAP[characterId]?.color ?? '#E8E4DC';
}

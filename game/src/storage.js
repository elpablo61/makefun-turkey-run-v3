// Gobble Dash — best score and best distance, kept in localStorage when
// the browser allows it, silently ignored when it does not (the hosted
// site and private modes may refuse storage; the game must still play).

const BEST_KEY = 'gobble-dash-best-v3';

export function loadBest() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    if (!raw) return { score: 0, distance: 0 };
    const parsed = JSON.parse(raw);
    return {
      score: Number(parsed.score) || 0,
      distance: Number(parsed.distance) || 0,
    };
  } catch {
    return { score: 0, distance: 0 };
  }
}

export function saveBest(best) {
  try {
    window.localStorage.setItem(BEST_KEY, JSON.stringify(best));
  } catch {
    // Storage unavailable: best score is a nice-to-have, never a blocker.
  }
}

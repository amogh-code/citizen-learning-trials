// What this browser remembers between visits. Nothing leaves it.
const KEY = 'citizen-learning-trials';
let now = {}; try { now = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { now = {}; }
export const kept = () => now;
export function keep(more) { now = { ...now, ...more }; try { localStorage.setItem(KEY, JSON.stringify(now)); } catch { /* private window: it lasts until the tab closes */ } dispatchEvent(new Event('kept')); }

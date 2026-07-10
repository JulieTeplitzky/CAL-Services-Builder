// lib/suggest.js
// Derives "you might also present" suggestions for a given service.
// Pure functions over the service list, no external calls.

// Add-on / accompaniment categories that pair with a main service.
const ADDON_CATEGORIES = ['Add Ons', 'Goodies'];

// Suggest other services that share strategic attributes or category vibe.
export function suggestedPairings(current, all, limit = 4) {
  if (!current) return [];
  const curAttrs = new Set(current.attrs || []);

  const scored = all
    .filter((s) => s.id !== current.id && s.status === 'Active')
    .map((s) => {
      let score = 0;
      // shared strategic attributes are the strongest signal
      const shared = (s.attrs || []).filter((a) => curAttrs.has(a)).length;
      score += shared * 3;
      // same category is a mild signal
      if (s.category === current.category) score += 1;
      // same regional theme is a strong signal when present
      if (current.regional && s.regional === current.regional) score += 4;
      // prefer things that aren't the same base service
      return { s, score, shared };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((x) => ({ ...x.s, _shared: x.shared }));
}

// Suggest add-ons (branded items, goodies, disposables) to round out a presentation.
export function suggestedAddOns(current, all, limit = 4) {
  if (!current) return [];
  // Don't suggest add-ons for an add-on.
  if (ADDON_CATEGORIES.includes(current.category)) return [];
  return all
    .filter((s) => ADDON_CATEGORIES.includes(s.category) && s.status === 'Active')
    .slice(0, limit);
}

/**
 * Bloom / domain tags from admin API shapes; show N/A when missing.
 */

export const COGNITIVE_DOMAIN_KEYS = [
  "cognitive",
  "cognitive_level",
  "cognitiveLevel",
  "cognitive_domain",
  "cognitiveDomain",
];

export const AFFECTIVE_DOMAIN_KEYS = [
  "affective",
  "affective_level",
  "affectiveLevel",
  "affective_domain",
  "affectiveDomain",
];

export const PSYCHOMOTOR_DOMAIN_KEYS = [
  "psychomotor",
  "psychomotor_level",
  "psychomotorLevel",
  "psychomotor_domain",
  "psychomotorDomain",
];

export function resolveDomainTag(obj, keys, fallback = "N/A") {
  if (!obj || typeof obj !== "object") return fallback;
  for (const key of keys) {
    const value = obj[key];
    if (value === 0) return value;
    if (value === null || value === undefined) continue;
    if (typeof value === "string") {
      if (value.trim() !== "") return value.trim();
      continue;
    }
    return value;
  }
  return fallback;
}

/**
 * Request browser fullscreen for the skill / DOAP monitored attempt.
 * Must run in direct response to a user gesture (e.g. Start Activity click).
 * Returns a promise that resolves to true if fullscreen was entered, false otherwise.
 */
export function requestSkillAssessmentFullscreen() {
  if (typeof document === "undefined") {
    return Promise.resolve(false);
  }
  const el = document.documentElement;
  const req =
    el.requestFullscreen ||
    el.webkitRequestFullscreen ||
    el.webkitRequestFullScreen ||
    el.mozRequestFullScreen ||
    el.msRequestFullscreen;
  if (typeof req !== "function") {
    return Promise.resolve(false);
  }
  try {
    const out = req.call(el);
    if (out && typeof out.then === "function") {
      return out.then(() => true).catch(() => false);
    }
    return Promise.resolve(true);
  } catch {
    return Promise.resolve(false);
  }
}

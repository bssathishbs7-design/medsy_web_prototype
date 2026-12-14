/**
 * Cert badge eligibility from activity detail API and/or list-row activity props.
 * Uses OR over flag fields (not ??) so explicit false on one field does not hide true on another.
 */
function truthyCertFlag(value) {
  if (value === true || value === 1) return true;
  if (typeof value === "string") {
    const s = value.toLowerCase().trim();
    return s === "true" || s === "1" || s === "yes";
  }
  return false;
}

function normalizedStatus(value) {
  return String(value || "")
    .toLowerCase()
    .trim();
}

export function isActivityCertEligible(activityData, activity) {
  const sources = [activityData, activity].filter(Boolean);
  for (const obj of sources) {
    if (
      truthyCertFlag(obj.is_certifiable) ||
      truthyCertFlag(obj.certifiable) ||
      truthyCertFlag(obj.is_certified) ||
      truthyCertFlag(obj.certified) ||
      truthyCertFlag(obj.isCertifiable) ||
      truthyCertFlag(obj.isCertified)
    ) {
      return true;
    }
  }
  for (const obj of sources) {
    if (
      normalizedStatus(obj.status) === "certified" ||
      normalizedStatus(obj.overall_status) === "certified"
    ) {
      return true;
    }
  }
  return false;
}

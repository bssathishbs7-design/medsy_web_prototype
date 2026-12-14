const PUBLIC_FIRST_SEGMENTS = new Set([
  "signIn",
  "signUp",
  "login",
  "universities",
  "blog",
  "terms-and-conditions",
  "privacy-policy",
  "cancelpolicy",
  "refundpolicy",
  "our-team",
  "aboutus",
  "coursehome",
  "coursedetails",
  "forgot-password",
  "reset-password",
  "report",
  "health",
  "yearwise",
  "MBBSStudents",
  "medsypolicy",
]);

/** Normalize login API `institution` (string or string[]) to a single route key. */
export function getPrimaryInstitutionKey(institution) {
  if (!institution) return "medsy";
  if (Array.isArray(institution)) {
    const first = institution.find((k) => k && String(k).trim());
    return first ? String(first).trim().replace(/^\/+/, "") : "medsy";
  }
  const raw = String(institution).trim();
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      return getPrimaryInstitutionKey(parsed);
    } catch {
      /* fall through */
    }
  }
  if (raw.includes(",")) {
    return raw.split(",")[0].trim().replace(/^\/+/, "") || "medsy";
  }
  return raw.replace(/^\/+/, "") || "medsy";
}

export function persistPrimaryInstitution(institution) {
  if (typeof window === "undefined") return "medsy";
  const key = getPrimaryInstitutionKey(institution);
  localStorage.setItem("institution", key);
  return key;
}

export function isInstitutionScopedPath(pathname) {
  if (!pathname || pathname === "/") return false;
  const segment = pathname.split("/").filter(Boolean)[0];
  if (!segment) return false;
  return !PUBLIC_FIRST_SEGMENTS.has(segment);
}

/** When logged in, keep `/[college]/...` aligned with the student's college key. */
export function syncInstitutionRoute(pathname, router, authToken) {
  if (typeof window === "undefined" || !pathname || !router || !authToken) {
    return;
  }
  if (!isInstitutionScopedPath(pathname)) return;

  const segments = pathname.split("/").filter(Boolean);
  const urlKey = segments[0];
  const storedKey = getPrimaryInstitutionKey(
    localStorage.getItem("institution"),
  );

  if (!storedKey || urlKey === storedKey) return;

  const rest = segments.slice(1).join("/");
  const target = rest ? `/${storedKey}/${rest}` : `/${storedKey}/dashboard`;
  router.replace(target);
}

import Cookies from "js-cookie";
import { url } from "../../helper/apiurls/apiurls";

const LOGBOOK_API = `${url}/api/logbook/user`;

/** Error carrying the backend's code (e.g. STALE_ENTRY) and HTTP status. */
export class LogbookApiError extends Error {
  constructor(message, code, status) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export const SAMPLE_READ_ONLY =
  "Sample data is showing, so nothing can be saved until the Logbook service is back.";

// While on, the page shows sample data and no request reaches the server.
let sampleMode = false;
export const isLogbookSampleMode = () => sampleMode;
export const setLogbookSampleMode = (enabled) => {
  sampleMode = enabled;
};
/**
 * Only treat unreachable / gateway failures as an outage.
 * Auth and application 4xx/5xx must surface as real errors, not sample data.
 */
export const isLogbookOutage = (error) => {
  const status = error?.status;
  if (status == null) {
    // fetch failed before HTTP (network down, CORS, offline)
    return true;
  }
  return status === 502 || status === 503 || status === 504;
};

// Reads started early, each handed to the first caller that asks for that path.
const prefetched = new Map();

function prefetchLogbook(path) {
  prefetched.delete(path);
  const request = logbookRequest(path);
  request.catch(() => {}); // Whoever takes the request reports its failure.
  prefetched.set(path, request);
}

export async function logbookRequest(path, { method = "GET", body } = {}) {
  if (sampleMode) throw new LogbookApiError(SAMPLE_READ_ONLY, "SAMPLE_MODE");
  if (method === "GET" && prefetched.has(path)) {
    const request = prefetched.get(path);
    prefetched.delete(path);
    return request;
  }
  const response = await fetch(`${LOGBOOK_API}${path}`, {
    method,
    headers: {
      Authorization: Cookies.get("token") || "",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.status === false) {
    throw new LogbookApiError(
      payload.message || `Logbook request failed (${response.status}).`,
      payload.code,
      response.status,
    );
  }
  return payload.data;
}

/** Store one (already resized) photo privately; returns the attachment to put on the entry. */
export async function uploadLogbookPhoto(blob, name) {
  if (sampleMode) throw new LogbookApiError(SAMPLE_READ_ONLY, "SAMPLE_MODE");
  const form = new FormData();
  form.append("file", blob, name);
  const response = await fetch(`${LOGBOOK_API}/evidence`, {
    method: "POST",
    headers: { Authorization: Cookies.get("token") || "" },
    body: form,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.status === false)
    throw new LogbookApiError(payload.message || "This photo could not be uploaded.", payload.code, response.status);
  return payload.data;
}

/** Load the logged-in student, their real subjects and each subject's reviewers. */
export async function loadLogbookDirectory() {
  sampleMode = false; // Every visit tries the real service again.
  // The page reads these next and they don't need the directory, so don't wait for it.
  prefetchLogbook("/entries");
  prefetchLogbook("/signoffs");
  const [me, catalog] = await Promise.all([
    logbookRequest("/me"),
    logbookRequest("/catalog"),
  ]);
  const subjects = Array.isArray(catalog?.subjects) ? catalog.subjects : [];
  const reviewerLists = await Promise.all(
    subjects.map((subject) =>
      logbookRequest(`/reviewers?subjectId=${encodeURIComponent(subject.id)}`).then(
        (people) => (Array.isArray(people) ? people : []).map((person) => ({
          ...person,
          subjectId: subject.id,
        })),
      ),
    ),
  );
  const reviewers = new Map();
  reviewerLists.flat().forEach((person) => {
    const known = reviewers.get(person.id);
    reviewers.set(person.id, {
      id: person.id,
      name: person.name,
      role: person.approverRoles?.includes("Hod") ? "HoD" : "Faculty",
      departments: [...(known?.departments || []), person.subjectId],
    });
  });
  return {
    identity: {
      id: me.id, registerId: me.registerId, name: me.name, role: "Student",
      programme: me.courseName, batch: me.admissionBatch,
    },
    phase: me.phase,
    catalog,
    reviewers: [...reviewers.values()],
  };
}

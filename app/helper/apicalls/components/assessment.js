import { decryptQuestionRows, readEncryptedPaper, rememberEncryptedPaper } from "../../../UpdateUI/Assessment/encryptedPaper";
import {
  GET_ASSESSMENT_BY_STATUS,
  GET_ASSESSMENT_HEADER_DATA,
  GET_ASSESSMENT_PROGRESS,
  GET_ASSESSMENT_TIMING,
  // GET_ASSESSMENT_LOGS,
  GET_ASSESSMENT_RESULT_API,
  GET_CONFIGURE_RULES,
  GET_COUNT_SEEN_API,
  GET_LOGS_DETAILS,
  GET_SINGLE_ASSESSMENT_DATA,
  SAVE_ASSESSMENT_LOGS,
  SAVE_ASSESSMENT_PROGRESS,
  START_ASSESSMENT_API,
  SUBMIT_EXAM_API,
  GET_NEW_UI_ASSESSMENTS,
  START_NEW_UI_ASSESSMENT,
  SUBMIT_NEW_UI_ASSESSMENT,
  GET_NEW_UI_ASSESSMENT_RESULT,
  GET_NEW_UI_ASSESSMENT_QUESTION_PAPER,
  GET_NEW_UI_QUESTION_PAPER,
} from "../../apiurls/apiurls";

export default function getAssessmentHeaderData(token) {
  return fetch(GET_ASSESSMENT_HEADER_DATA, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  }).then((res) => res.json());
}

export function getAssessmentByStatus(token, status, search = "") {
  return fetch(
    GET_ASSESSMENT_BY_STATUS +
      `?status=${status}${search ? `&search=${search}` : ""}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  ).then((res) => res.json());
}

export function getSingleAssessmentData(token, id) {
  return fetch(GET_SINGLE_ASSESSMENT_DATA + `?assessment_id=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  }).then((res) => res.json());
}

export function getAssessmentCountSeenApi(token, tab) {
  return fetch(GET_COUNT_SEEN_API + `?tab=${tab}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  }).then((res) => res.json());
}

export function getSingleAssessmentResultApi(token, id) {
  return fetch(GET_ASSESSMENT_RESULT_API + `?assessment_id=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  }).then((res) => res.json());
}

export async function submitExamApi(token, data) {
  return await fetch(SUBMIT_EXAM_API, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export function getStartAssessment(token, id) {
  return fetch(START_ASSESSMENT_API + `?assessment_id=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  }).then((res) => res.json());
}

export async function saveAssessmentLogs(token, data) {
  return await fetch(SAVE_ASSESSMENT_LOGS, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export function getAssessmentLogs(token, id) {
  return fetch(GET_LOGS_DETAILS + `?assessment_id=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  }).then((res) => res.json());
}

export async function submitAssessmentProgress(token, data) {
  return await fetch(SAVE_ASSESSMENT_PROGRESS, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export function getAssessmentProgress(token, id) {
  return fetch(GET_ASSESSMENT_PROGRESS + `?assessment_id=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  }).then((res) => res.json());
}

export function getAssessmentTiming(token, id) {
  return fetch(GET_ASSESSMENT_TIMING + `?assessment_id=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  }).then((res) => res.json());
}

export function getConfigureRules(token, id) {
  return fetch(GET_CONFIGURE_RULES + `?assessment_id=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  }).then((res) => res.json());
}

/**
 * Read assessment JSON with a 30-second timeout and bounded transient retries.
 * @param {string} url API endpoint.
 * @param {string} token Student authorization token.
 * @param {RequestInit & {retrySafe?: boolean}} options Only reads and ordinary draft snapshots may retry.
 * @returns {Promise<Object>} Parsed API response; errors retain HTTP status and server time.
 */
const assessmentJsonRequest = async (url, token, options = {}) => {
  const { retrySafe = !options.method || options.method === "GET", ...requestOptions } = options;
  const delays = retrySafe ? [500, 1000, 2000] : [];
  for (let attempt = 0; ; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    let retry = false;
    try {
      const response = await fetch(url, {
        ...requestOptions,
        signal: controller.signal,
        headers: {
          Authorization: token,
          ...(requestOptions.body ? { "Content-Type": "application/json" } : {}),
          ...(requestOptions.headers || {}),
        },
      });
      let body;
      try { body = await response.json(); } catch (error) {
        if (controller.signal.aborted) throw error;
        body = null;
      }
      if (body?.data?.serverNow || body?.serverNow) rememberServerNow(body?.data?.serverNow || body.serverNow);
      if (!response.ok || !body || body.status === false) {
        const transient = response.status === 502 || response.status === 503;
        const error = new Error(transient
          ? "The assessment server is busy. Please retry shortly."
          : body?.message || body?.Details || "The assessment server returned an invalid response. Please retry.");
        error.status = response.status;
        error.serverNow = body?.data?.serverNow || body?.serverNow;
        if (transient && attempt < delays.length) retry = true;
        else throw error;
      } else {
        return body;
      }
    } catch (error) {
      if (error.name === "AbortError") {
        throw new Error("The assessment request timed out. Check your connection and retry.");
      }
      if (error instanceof TypeError) {
        throw new Error("Unable to reach the assessment server. Check your connection and retry.");
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
    if (retry) await new Promise(resolve => setTimeout(resolve, delays[attempt] + Math.floor(Math.random() * 251)));
  }
};

/**
 * Student My Assessments list (paginated card payload).
 * @param {string} token
 * @param {{ tab?: string, page?: number, limit?: number, includeSummary?: boolean }} [options]
 */
export function getNewUiAssessments(token, options = {}) {
  const params = new URLSearchParams();
  const tab = options.tab || "all";
  const page = options.page || 1;
  const limit = options.limit || 6;
  params.set("tab", tab);
  params.set("page", String(page));
  params.set("limit", String(limit));
  params.set("include_summary", options.includeSummary === false ? "0" : "1");
  return assessmentJsonRequest(`${GET_NEW_UI_ASSESSMENTS}?${params.toString()}`, token);
}

// Temporary HTTP testing mode. Set false to request encrypted papers again.
const TEMP_DISABLE_ENCRYPTED_PAPER = true;

/**
 * Request the assessment paper using the server's existing plain/encrypted mode.
 * @param {string} token Student authentication token.
 * @param {string|number} assessmentId Assessment identifier.
 * @param {{confirmStart?: boolean}} [options] Whether to start the attempt.
 * @returns {Promise<object>} Server response containing the assessment data.
 */
export function startNewUiAssessment(token, assessmentId, options = {}) {
  const confirmStart = Boolean(options.confirmStart);
  return assessmentJsonRequest(START_NEW_UI_ASSESSMENT, token, {
    method: "POST",
    body: JSON.stringify({
      assessment_id: assessmentId,
      confirm_start: confirmStart,
      confirmStart,
      encrypted_paper: !TEMP_DISABLE_ENCRYPTED_PAPER,
    }),
  }).then((response) => {
    if (TEMP_DISABLE_ENCRYPTED_PAPER) {
      const data = response?.data;
      if (data?.paperKey || data?.encryptedPaper) {
        if (!Array.isArray(data.questionRows) && !Array.isArray(data.questions)) {
          throw new Error("The server returned an encrypted paper. Plain question papers must be enabled on the backend for temporary HTTP testing.");
        }
        const plain = { ...data };
        delete plain.paperKey;
        delete plain.encryptedPaper;
        return { ...response, data: plain };
      }
      return response;
    }
    const packed = response?.data?.encryptedPaper;
    if (packed) rememberEncryptedPaper(assessmentId || response?.data?.id, packed);
    return response;
  });
}

async function withDecryptedRows(token, assessmentId, data) {
  if (!data || typeof data !== "object" || !data.paperKey) return data;
  let packed = data.encryptedPaper || readEncryptedPaper(assessmentId);
  const version = data.paperVersion || "";
  const stale = Boolean(
    data.paperChanged
    || !packed?.ciphertext
    || (version && packed.paperVersion && packed.paperVersion !== version)
  );
  let next = data;
  if (stale) {
    const refreshed = await startNewUiAssessment(token, assessmentId, { confirmStart: false });
    rememberServerNow(refreshed?.data?.serverNow);
    next = { ...data, ...(refreshed?.data || {}) };
    packed = next.encryptedPaper || packed;
  }
  if (!packed?.ciphertext || !next.paperKey) return next;
  const rows = await decryptQuestionRows(next.paperKey, packed);
  const safe = { ...next };
  delete safe.paperKey;
  delete safe.encryptedPaper;
  return { ...safe, questionRows: rows, questions: rows, paperChanged: false };
}

const SERVER_CLOCK_OFFSET_KEY = "medsy-server-clock-offset-ms";

// Counted with performance.now(): changing the device clock during the exam does not move it.
let serverClockAnchor = null;

const monotonicMs = () => (
  typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : null
);

export function rememberServerNow(serverNow) {
  const parsed = Date.parse(serverNow);
  if (!Number.isFinite(parsed)) return;
  const base = monotonicMs();
  if (base !== null) serverClockAnchor = { serverMs: parsed, base };
  try {
    sessionStorage.setItem(SERVER_CLOCK_OFFSET_KEY, String(parsed - Date.now()));
  } catch {
    /* private mode: the page keeps using the device clock */
  }
}

export function serverNowMs() {
  const now = monotonicMs();
  if (serverClockAnchor && now !== null) return serverClockAnchor.serverMs + (now - serverClockAnchor.base);
  let offset = 0;
  try {
    const parsed = Number(sessionStorage.getItem(SERVER_CLOCK_OFFSET_KEY));
    if (Number.isFinite(parsed)) offset = parsed;
  } catch {
    offset = 0;
  }
  return Date.now() + offset;
}

const waitMs = (ms) => new Promise((resolve) => {
  window.setTimeout(resolve, ms);
});

/** Confirm start. A 409 "not live yet" retries, then reloads the schedule. */
export async function confirmLiveStart(token, assessmentId, scheduledStartMs) {
  const now = serverNowMs();
  if (Number.isFinite(scheduledStartMs) && now >= scheduledStartMs && (now - scheduledStartMs) < 3000) {
    await waitMs(Math.floor(Math.random() * 2001));
  }
  let lastError = null;
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    try {
      const response = await startNewUiAssessment(token, assessmentId, { confirmStart: true });
      rememberServerNow(response?.data?.serverNow);
      if (response?.data?.paperKey) {
        response.data = await withDecryptedRows(token, assessmentId, response.data);
      }
      return { ok: true, response };
    } catch (error) {
      const message = String(error?.message || "");
      if (!message.toLowerCase().includes("not live yet")) throw error;
      lastError = error;
      if (attempt < 6) await waitMs(1500 + Math.floor(Math.random() * 501));
    }
  }
  const refreshed = await startNewUiAssessment(token, assessmentId, { confirmStart: false });
  rememberServerNow(refreshed?.data?.serverNow);
  return { ok: false, scheduleChanged: true, response: refreshed, error: lastError };
}

/** Reload a live paper after a refresh. The key is not kept in browser storage. */
export async function restoreEncryptedExamPaper(token, assessmentId) {
  const response = await startNewUiAssessment(token, assessmentId, { confirmStart: false });
  rememberServerNow(response?.data?.serverNow);
  if (!response?.data?.paperKey) return response?.data || null;
  return withDecryptedRows(token, assessmentId, response.data);
}

export function submitNewUiAssessment(token, payload) {
  return assessmentJsonRequest(SUBMIT_NEW_UI_ASSESSMENT, token, {
    method: "POST",
    retrySafe: payload.finalize === false && !payload.proctoring,
    body: JSON.stringify(payload),
  });
}

export function getNewUiAssessmentResult(token, assessmentId) {
  const params = new URLSearchParams({ assessment_id: assessmentId });
  return assessmentJsonRequest(`${GET_NEW_UI_ASSESSMENT_RESULT}?${params}`, token);
}

export function getNewUiAssessmentQuestionPaper(token, assessmentId) {
  const params = new URLSearchParams({ assessment_id: assessmentId });
  return assessmentJsonRequest(`${GET_NEW_UI_ASSESSMENT_QUESTION_PAPER}?${params}`, token);
}

/** Question paper for absent students after results are published. */
export function getNewUiQuestionPaper(token, assessmentId) {
  const params = new URLSearchParams({ assessment_id: assessmentId });
  return assessmentJsonRequest(`${GET_NEW_UI_QUESTION_PAPER}?${params}`, token);
}

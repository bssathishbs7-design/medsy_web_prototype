import { DOAP_ACTIVIY_API } from "../../apiurls/apiurls";

export default async function getDoapActivities(token) {
  return await fetch(`${DOAP_ACTIVIY_API}/getallUserDoapactivity`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

export async function getDoapActivityQuestionsByActivityId(activityId, token) {
  return await fetch(`${DOAP_ACTIVIY_API}/questions?activity=${activityId}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

export async function submitActivityexam(token, data) {
  return await fetch(`${DOAP_ACTIVIY_API}/activitysubmit`, {
    method: "POST",
    body: JSON.stringify(data),
    keepalive: true,
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

/** New UI skill assessment board — assigned / live / completed / published results. */
export async function getSkillAssessmentActivities(token) {
  return await fetch(`${DOAP_ACTIVIY_API}/skillAssessmentActivities`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

/** Published skill results + exam layout + Bloom domain % for learner dashboard charts. */
export async function getSkillAssessmentDashboard(token) {
  return await fetch(`${DOAP_ACTIVIY_API}/skillAssessmentDashboard`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

/** Learner assignment summary (answers + publish flag) for progress / results page. */
export async function getMyAssignmentDetail(token, activityId, attemptCount) {
  const id = encodeURIComponent(String(activityId ?? "").trim());
  let url = `${DOAP_ACTIVIY_API}/myAssignmentDetail?activity=${id}`;
  const ac = Number(attemptCount);
  if (Number.isFinite(ac) && ac >= 1) {
    url += `&attempt_count=${encodeURIComponent(String(ac))}`;
  }
  return await fetch(url, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

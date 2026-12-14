import { STUDY_TIME_URL, SUBJECT_STUDY_TIME_URL } from "../../apiurls/apiurls";

export default async function studyTimeApi(token, time) {
  const url = time ? `${STUDY_TIME_URL}?time_spent=2` : `${STUDY_TIME_URL}`;
  return await fetch(url, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export async function studyTimeSpentApi(subjectKey, token, time) {
  const url = time
    ? `${SUBJECT_STUDY_TIME_URL}?subject=${subjectKey}&time_spent=2`
    : `${SUBJECT_STUDY_TIME_URL}?subject=${subjectKey}`;

  return await fetch(url, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export async function studyTimeSubjectApi(subject, token) {
  return await fetch(`${STUDY_TIME_URL}?subject=${subject}`, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

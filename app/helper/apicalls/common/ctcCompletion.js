import {
  ACTIVE_RECALL_COMPLETE_API,
  ADAPTIVE_LEARNING_COMPLETE_API,
  CTC_COMPLETE_API_URL,
  GET_COMPLETE_API_URL,
} from "../../apiurls/apiurls";

export async function ctcCompletion(token, data) {
  return await fetch(CTC_COMPLETE_API_URL, {
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function adaptiveLearningCompletion(
  token,
  pageId,
  currentlayer,
  key
) {
  const url = `${ADAPTIVE_LEARNING_COMPLETE_API}?page=${encodeURIComponent(
    pageId
  )}&layer=${encodeURIComponent(currentlayer)}&key=${encodeURIComponent(key)}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });

  const responseData = await response.json();
  return responseData;
}

export async function activeRecallCompletion(token, pageId, currentlayer, key) {
  const url = `${ACTIVE_RECALL_COMPLETE_API}?page=${encodeURIComponent(
    pageId
  )}&layer=${encodeURIComponent(currentlayer)}&key=${encodeURIComponent(key)}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });

  const responseData = await response.json();
  return responseData;
}

export async function getCtcCompletionData(
  token,
  layer,
  key,
  type,
  sequence,
  mark,
  page,
  user_answer
) {
  const params = new URLSearchParams({
    layer: layer || "",
    key: key || "",
    type: type || "",
    sequence: sequence || "",
    mark: mark || "",
    page: page || "",
    user_answer: user_answer || "",
  });

  return await fetch(`${GET_COMPLETE_API_URL}?${params.toString()}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

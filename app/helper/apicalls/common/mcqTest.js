import {
  ACTIVE_RECALL_SUBMIT_API,
  ADAPTIVE_LEARNING_GET_RESULT_API,
  ADAPTIVE_LEARNING_SUBMIT_API,
  GET_ACTIVE_RECALL_RESULT_API,
  GET_EXAM_MCQ_RESULT_URL,
  GET_IMAGES_VIDEOS_URL,
  GET_MCQ_ANSWER,
  GET_PAGES_MARKDOWN_DATA,
  ON_TIME_MCQ_COMPLETION_STATUS,
  ON_TIME_MCQ_COMPLETION_URL,
  ON_TIME_MCQ_SUBMISSION_URL,
  ON_TIME_MCQ_TIME_SPEND_URL,
  SUBMIT_EXAM_MCQ_URL,
  SUBMIT_EXAM_URL,
} from "../../apiurls/apiurls";

export default async function getOnTimeMcqData(
  course,
  currentlayer,
  id,
  pageId,
  pageType,
  token
) {
  return await fetch(
    GET_PAGES_MARKDOWN_DATA +
      `?course=${course}&layer=${currentlayer}&key=${id}&page=${pageId}&type=${pageType}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );
}

export async function getOnTimeMcqGenerateData(
  currentlayer,
  id,
  pageType,
  token
) {
  return await fetch(
    GET_IMAGES_VIDEOS_URL + `?layer=${currentlayer}&key=${id}&type=${pageType}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );
}

export async function onTimeMcqCompletion(layer, id, pageId, token) {
  return await fetch(
    `${ON_TIME_MCQ_COMPLETION_STATUS}?layer=${layer}&key=${id}&page=${pageId}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    }
  );
}

export async function getMcqAnswer(layer, id, pageId, token) {
  return await fetch(
    `${GET_MCQ_ANSWER}?layer=${layer}&key=${id}&page=${pageId}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    }
  );
}

export async function onTimeMcqSubmission(data, layer, id, token) {
  return await fetch(`${ON_TIME_MCQ_SUBMISSION_URL}?layer=${layer}&key=${id}`, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export async function onTimeMcqTimeSpend(data, currentlayer, layerKey, token) {
  return await fetch(
    `${ON_TIME_MCQ_TIME_SPEND_URL}?layer=${currentlayer}&key=${layerKey}`,
    {
      method: "POST",
      body: JSON.stringify(data),
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    }
  );
}

export async function getOnTimeMcqCompletionStatus(id, layer, token) {
  return await fetch(
    ON_TIME_MCQ_COMPLETION_STATUS + `?key=${id}&current_layer=${layer}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );
}

export async function submitExamMcqTest(token, data) {
  return await fetch(SUBMIT_EXAM_MCQ_URL, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

export async function getExamMcqResult(page, layer, key, token) {
  return await fetch(
    GET_EXAM_MCQ_RESULT_URL + `?page=${page}&layer=${layer}&key=${key}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );
}

export async function getActiveRecallResult(page, token) {
  return await fetch(GET_ACTIVE_RECALL_RESULT_API + `?page=${page}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

export async function getAdaptiveLearningResult(page, token) {
  return await fetch(ADAPTIVE_LEARNING_GET_RESULT_API + `?page=${page}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

export async function submitExamTest(token, data) {
  return await fetch(SUBMIT_EXAM_URL + `?types=exam_validate`, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

export async function submitActiveRecallTest(page, count, token, data) {
  return await fetch(
    ACTIVE_RECALL_SUBMIT_API + `?page=${page}&question_count=${count}`,
    {
      method: "POST",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );
}

export async function submitAdaptiveLearningTest(page, count, token, data) {
  return await fetch(
    ADAPTIVE_LEARNING_SUBMIT_API + `?page=${page}&question_count=${count}`,
    {
      method: "POST",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );
}

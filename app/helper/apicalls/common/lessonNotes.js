import {
  CHAT_CLEAR_URL,
  CHAT_URL,
  GET_CHAT_HISTORY,
  GET_IP_URL,
  GET_LESSON_NOTES,
  GET_SUGGESTION_URL,
} from "../../apiurls/apiurls";

async function getLessonNotesData(id, layer, token) {
  return await fetch(GET_LESSON_NOTES + `?${layer}=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

async function chatClearApi(id, componentId, layer, ip, token) {
  return await fetch(
    `${CHAT_CLEAR_URL}?key=${id}&page=${componentId}&layer=${layer}&ip=${ip}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );
}

async function chatHistory(id, pageId, layer, token) {
  return await fetch(
    `${GET_CHAT_HISTORY}?key=${id}&page=${pageId}&layer=${layer}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );
}
async function getIpAddress() {
  return await fetch(GET_IP_URL, {
    method: "GET",
  });
}

async function getSuggestionData(key, layer, id, data, token) {
  return await fetch(
    GET_SUGGESTION_URL + `?key=${key}&layer=${layer}&component=${id}`,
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
async function chatApi(key, layer, data, ip, pageId, token) {
  return await fetch(
    `${CHAT_URL}?key=${key}&layer=${layer}&ip=${ip}&page=${pageId}`,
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

export {
  getLessonNotesData,
  getSuggestionData,
  chatApi,
  chatClearApi,
  getIpAddress,
  chatHistory,
};

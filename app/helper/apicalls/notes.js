import {
  SELF_NOTES_GET_URL,
  SELF_NOTES_UPDATE_URL,
  SELF_NOTES_DELETE_URL,
  SELF_NOTES_CREATE_URL,
  REQUEST_DEMO_API,
} from "../apiurls/apiurls";

export async function getSelfNotesData(token) {
  return await fetch(SELF_NOTES_GET_URL, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

export async function updateSelfNotesData(id, data, token) {
  const response = await fetch(SELF_NOTES_UPDATE_URL + `?id=${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
  });
  const responseData = await response.json();
  return responseData;
}

export async function deleteSelfNotesData(id, token) {
  const response = await fetch(SELF_NOTES_DELETE_URL + `?id=${id}`, {
    method: "DELETE",
    headers: {
      Authorization: token,
    },
  });
  const responseData = await response.json();
  return responseData;
}

export async function createNewNote(id, data, token) {
  return await fetch(SELF_NOTES_CREATE_URL + `?key=${id}`, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export async function postRequestApi(data) {
  return await fetch(REQUEST_DEMO_API, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

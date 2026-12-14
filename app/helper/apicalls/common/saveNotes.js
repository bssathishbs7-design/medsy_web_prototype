import {
  SAVE_NOTES_URL,
  SAVE_NOTES_UPDATE_URL,
  SAVE_NOTES_GET_URL,
  SAVE_NOTES_DELETE_URL,
  SAVED_NOTES_STATUS,
  SAVE_NOTES_URL_LAYER3,
  SAVE_NOTES_URL_LAYER2,
  SAVE_NOTES_URL_LAYER1,
  SAVE_NOTES_SUBJECT_PAGE,
} from "../../apiurls/apiurls";

export default async function saveNotesApi(
  data,
  currentlayer,
  id,
  token,
  sequence
) {
  const url =
    currentlayer == "subject"
      ? `${SAVE_NOTES_SUBJECT_PAGE}?key=${id}&sequence=${sequence}`
      : currentlayer == "layer3"
      ? `${SAVE_NOTES_URL_LAYER3}?key=${id}&sequence=${sequence}`
      : currentlayer == "layer2"
      ? `${SAVE_NOTES_URL_LAYER2}?key=${id}&sequence=${sequence}`
      : currentlayer == "layer1" &&
        `${SAVE_NOTES_URL_LAYER1}?key=${id}&sequence=${sequence}`;

  return await fetch(url, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export async function saveNotesSnapShotApi(
  data,
  currentlayer,
  id,
  token,
  sequence,
  index
) {
  const url =
    currentlayer == "subject"
      ? `${SAVE_NOTES_SUBJECT_PAGE}?key=${id}&sequence=${sequence}&index=${index}`
      : currentlayer == "layer3"
      ? `${SAVE_NOTES_URL_LAYER3}?key=${id}&sequence=${sequence}&index=${index}`
      : currentlayer == "layer2"
      ? `${SAVE_NOTES_URL_LAYER2}?key=${id}&sequence=${sequence}&index=${index}`
      : currentlayer == "layer1" &&
        `${SAVE_NOTES_URL_LAYER1}?key=${id}&sequence=${sequence}&index=${index}`;

  return await fetch(url, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export async function checkSavedNotesStatus(pageId, layer, id, token) {
  return await fetch(
    `${SAVED_NOTES_STATUS}?page=${pageId}&layer=${layer}&key=${id}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );
}

export async function getSaveNotesData(token, type) {
  let url = SAVE_NOTES_GET_URL;
  if (type) {
    url += `?type=${encodeURIComponent(type)}`;
  }
  return await fetch(url, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

export async function updateSavedNotesData(id, data, token) {
  const response = await fetch(SAVE_NOTES_UPDATE_URL + `?id=${id}`, {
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

export async function deleteSavedNotesData(id, token) {
  const response = await fetch(SAVE_NOTES_DELETE_URL + `?id=${id}`, {
    method: "DELETE",
    headers: {
      Authorization: token,
    },
  });
  const responseData = await response.json();
  return responseData;
}

export async function unsaveSavedNotesData(token, content, type, id) {
  const url = `${SAVE_NOTES_DELETE_URL}?content=${encodeURIComponent(
    content
  )}&type=${encodeURIComponent(type)}&page=${encodeURIComponent(id)}`;

  const response = await fetch(url, {
    method: "DELETE",
    headers: {
      Authorization: token,
    },
  });

  const responseData = await response.json();
  return responseData;
}

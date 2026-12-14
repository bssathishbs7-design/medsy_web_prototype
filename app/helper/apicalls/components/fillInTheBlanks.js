import {
  CONVERSATION_VALIDATION_URL,
  GET_IMAGES_VIDEOS_URL,
  LESSON_NOTES_FILL_UPS_URL,
  LESSON_NOTES_FILL_UPS_VALIDATE_URL,
} from "../../apiurls/apiurls";

async function getLessonNotesFillUpData(type, layer, id, token) {
  return await fetch(
    GET_IMAGES_VIDEOS_URL + `?type=${type}&key=${id}&layer=${layer}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );
}

async function lessonNotesFillupsValidationApi(id, layer, type, data, token) {
  return await fetch(
    CONVERSATION_VALIDATION_URL + `?type=${type}&key=${id}&layer=${layer}`,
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

export { lessonNotesFillupsValidationApi, getLessonNotesFillUpData };

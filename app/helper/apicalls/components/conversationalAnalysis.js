import {
  CONVERSATION_VALIDATION_URL,
  CONVERSATIONAL_ANALYSIS_URL,
  GET_IMAGES_VIDEOS_URL,
} from "../../apiurls/apiurls";

async function getConversationAnalysisData(type, id, layer, token) {
  return await fetch(
    GET_IMAGES_VIDEOS_URL + `?key=${id}&layer=${layer}&type=${type}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );
}
async function conversationAnalysisValidationApi(id, type, layer, data, token) {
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

export { conversationAnalysisValidationApi, getConversationAnalysisData };

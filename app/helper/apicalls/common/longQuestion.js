import { LONG_QUESTION_URL } from "../../apiurls/apiurls";

export default async function getLongQuestionData(id, layer, token) {
  return await fetch(LONG_QUESTION_URL + `?${layer}=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

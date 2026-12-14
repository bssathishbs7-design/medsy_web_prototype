import { ADAPTIVE_LEARNING_DATA_API } from "../apiurls/apiurls";

export default async function getAdaptiveLearningData(id, token) {
  return await fetch(ADAPTIVE_LEARNING_DATA_API + `?course=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

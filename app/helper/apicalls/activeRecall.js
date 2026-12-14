import { ACTIVE_RECALL_DATA_URL } from "../apiurls/apiurls";

export default async function getActiveRecallData(id, token) {
  return await fetch(ACTIVE_RECALL_DATA_URL + `?course=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

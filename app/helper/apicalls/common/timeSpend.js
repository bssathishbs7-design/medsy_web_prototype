import { TIME_SPEND_URL } from "../../apiurls/apiurls";

export default async function timeSpendApi(key, layer, componentId, token) {
  return await fetch(`${TIME_SPEND_URL}?key=${key}&layer=${layer}`, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

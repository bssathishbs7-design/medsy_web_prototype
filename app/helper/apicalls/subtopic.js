import { GET_LAYER2_DATA } from "../apiurls/apiurls";
import { GET_LESSON_NOTES } from "../apiurls/apiurls";

export default async function getLayer2Data(id, layercount, token) {
  const URL = layercount
    ? GET_LAYER2_DATA + `?layer2=${id}`
    : GET_LESSON_NOTES + `?layer3=${id}`;

  return await fetch(URL, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

import { GET_TOPICS_DATA } from "../apiurls/apiurls";
import { GET_SUB_TOPICS_DATA } from "../apiurls/apiurls";

export default async function getTopicsData(id, layerscount, token) {
  const URL = layerscount ? GET_TOPICS_DATA : GET_SUB_TOPICS_DATA;

  return await fetch(URL + `?subject=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

import { GET_SUB_TOPICS_DATA } from "../apiurls/apiurls";
import { GET_LAYER2_DATA } from "../apiurls/apiurls";

export default async function getSubTopicsData(id, layerscount, token) {
  const URL = layerscount ? GET_SUB_TOPICS_DATA : GET_LAYER2_DATA;
  return await fetch(URL + `?${layerscount ? "layer1" : "layer2"}=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

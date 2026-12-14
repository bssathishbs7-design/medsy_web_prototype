import { GET_LAYERS_COUNT } from "../../apiurls/apiurls";

export default async function getLayersCount(id, token) {
  return await fetch(GET_LAYERS_COUNT + `?key=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

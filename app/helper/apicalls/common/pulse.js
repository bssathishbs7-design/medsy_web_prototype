import { PULSE_DATA_URL } from "../../apiurls/apiurls";

export default async function getPulseData(id, layer, token) {
  return await fetch(PULSE_DATA_URL + `?${layer}=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

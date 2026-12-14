import { GET_BREAD_CRUMPS_DATA } from "../../apiurls/apiurls";

export default async function getBreadCrumpsData(id, token) {
  const data = await fetch(GET_BREAD_CRUMPS_DATA + `?course=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
  return data;
}

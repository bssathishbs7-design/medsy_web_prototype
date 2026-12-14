import { GET_SELECTION_DATA } from "../../apiurls/apiurls";

export default async function getSelectionData(id, token) {
  return await fetch(GET_SELECTION_DATA + id, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

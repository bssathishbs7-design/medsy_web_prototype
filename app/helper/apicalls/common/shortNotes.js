import { SHORT_NOTES_URL } from "../../apiurls/apiurls";

export default async function getShortNotesData(id, keyvalue, layer, token) {
  return await fetch(SHORT_NOTES_URL + `?keytype=${keyvalue}&${layer}=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

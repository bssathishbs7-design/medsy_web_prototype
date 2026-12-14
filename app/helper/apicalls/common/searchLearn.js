import { SEARCH_URL } from "../../apiurls/apiurls";

export default async function getLearnSearchedData(key, search, token) {
  return await fetch(SEARCH_URL + `?key=${key}&search=${search}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

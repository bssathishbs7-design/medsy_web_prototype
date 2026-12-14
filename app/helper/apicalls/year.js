import { GET_SEO_CONTENT_URL, GET_SUBJECT_DATA } from "../apiurls/apiurls";

export default async function getSubjectData(id, token) {
  return await fetch(GET_SUBJECT_DATA + `?year=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

export async function getSeoContentData(id, token, year) {
  return await fetch(GET_SEO_CONTENT_URL + `?key=${id}&data=${year}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

import { GET_USER_DETAILS, GET_YEAR_DATA_URL } from "../apiurls/apiurls";

export default async function getYearData(id, token) {
  return await fetch(GET_YEAR_DATA_URL + `?course=${id}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

export async function getYearUserDetails(token) {
  return await fetch(GET_USER_DETAILS, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

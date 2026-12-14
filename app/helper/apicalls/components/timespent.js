import { ANALYTICS_TIME_SPENT_URL } from "../../apiurls/apiurls";

export default async function getTimeSpentData(token,key) {
  return await fetch(ANALYTICS_TIME_SPENT_URL + `?key=${key}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}
import { GET_ANALYTICS_DATA } from "../apiurls/apiurls";

export default async function getAnalytics(token, year) {
  const query = year ? `?year=${encodeURIComponent(year)}` : "";
  return await fetch(`${GET_ANALYTICS_DATA}${query}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

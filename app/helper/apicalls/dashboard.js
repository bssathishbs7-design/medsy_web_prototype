import { DASHBOARD_URL, FIND_USER_PHONE_NUMBER } from "../apiurls/apiurls";

export async function getDashboardData(token, year) {
  const query = year ? `?year=${encodeURIComponent(year)}` : "";
  return fetch(`${DASHBOARD_URL}${query}`, {
    method: "GET",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export async function findUserPhoneNumber(token) {
  return fetch(FIND_USER_PHONE_NUMBER, {
    method: "GET",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

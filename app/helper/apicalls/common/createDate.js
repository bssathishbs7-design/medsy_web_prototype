import { CREATE_DATE_URL } from "../../apiurls/apiurls";

export default async function createDateApi(token) {
  return await fetch(`${CREATE_DATE_URL}`, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

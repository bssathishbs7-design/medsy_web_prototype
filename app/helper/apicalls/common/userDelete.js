import { DELETE_USER_ACCOUNT_URL } from "../../apiurls/apiurls";

export default async function userDeleteApi(token) {
  const url = DELETE_USER_ACCOUNT_URL;
  return await fetch(url, {
    method: "DELETE",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

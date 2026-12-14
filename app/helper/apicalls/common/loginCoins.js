import { isTokenValid } from "../../../commonFunction/commonFunction";
import { TRANSACTION_DETAILS, LOGIN_COINS_URL } from "../../apiurls/apiurls";

export async function loginCoinsApi(data, token) {
  return await fetch(`${LOGIN_COINS_URL}`, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

// export async function getComponentsPermissions(token, course, year) {
//   return await fetch(
//     `${TRANSACTION_DETAILS}${course && `?course=${course}`}${
//       year && `&year=${year}`
//     }`,
//     {
//       method: 'GET',
//       headers: {
//         Authorization: token,
//       },
//     }
//   );
// }

export async function getComponentsPermissions(token, course, year) {
  const url = `${TRANSACTION_DETAILS}${course ? `?course=${course}` : ""}${
    year ? `&year=${year}` : ""
  }`;

  const headers = {};
  if (isTokenValid(token)) {
    headers.Authorization = token;
  }

  return await fetch(url, {
    method: "GET",
    headers,
  });
}

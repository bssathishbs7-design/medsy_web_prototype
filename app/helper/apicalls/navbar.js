import { GET_NAVBAR_DATA } from "../apiurls/apiurls";

export default async function getNavbarData(id, token) {
  if (id?.length > 0)
    return await fetch(GET_NAVBAR_DATA + `?key=${id}`, {
      method: "GET",
      headers: {
        Authorization: token,
      },
    });
  else return {};
}

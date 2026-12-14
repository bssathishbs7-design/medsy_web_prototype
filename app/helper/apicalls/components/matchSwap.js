import { GET_IMAGES_VIDEOS_URL } from "../../apiurls/apiurls";

export default async function getMatchData(type, layer, id, token) {
  return await fetch(
    GET_IMAGES_VIDEOS_URL + `?key=${id}&layer=${layer}&type=${type}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );
}

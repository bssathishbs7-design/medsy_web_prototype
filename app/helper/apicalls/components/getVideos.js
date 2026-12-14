import { GET_IMAGES_VIDEOS_URL } from "../../apiurls/apiurls";

export default function getVideosApi(type, query, layer, id, token, signal) {
  return fetch(
    GET_IMAGES_VIDEOS_URL +
      `?type=${type}&layer=${layer}&key=${id}&query="${query}"`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
      signal,
    }
  ).then((res) => res.json());
}

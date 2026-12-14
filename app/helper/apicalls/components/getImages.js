import { GET_IMAGES_VIDEOS_URL } from "../../apiurls/apiurls";

export default function getImagesApi(
  type,
  query,
  layer,
  id,
  token,
  signal,
  images
) {
  return fetch(
    GET_IMAGES_VIDEOS_URL +
      `?type=${type}&layer=${layer}&key=${id}&query=${encodeURIComponent(query || "")}${
        images ? `&images=${images}` : ""
      }`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
      signal,
    }
  ).then((response) => response.json()); // Ensure .json() is called properly
}

import {
  GET_PAGES_LIST_LAYER1,
  GET_PAGES_LIST_LAYER2,
  GET_PAGES_LIST_LAYER3,
  GET_SUBJECT_LIST_DATA,
} from "../../apiurls/apiurls";

export default async function getPagesList(course, layer, key, token) {
  const url =
    layer == "layer3"
      ? GET_PAGES_LIST_LAYER3
      : layer == "layer2"
      ? GET_PAGES_LIST_LAYER2
      : GET_PAGES_LIST_LAYER1;

  return await fetch(url + `?course=${course}&key=${key}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

export async function getSubjectList(course, key, token) {
  const url = GET_SUBJECT_LIST_DATA;
  return await fetch(url + `?course=${course}&key=${key}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

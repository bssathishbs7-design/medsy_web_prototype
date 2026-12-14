import {
  GET_DEEP_DIVE_AND_SUMMARIZE_URL,
  GET_PAGES_MARKDOWN_DATA,
} from "../../apiurls/apiurls";

export default function getPagesMarkDownData(
  course,
  layer,
  id,
  pageId,
  token,
  pageType
) {
  return fetch(
    GET_PAGES_MARKDOWN_DATA +
      `?course=${course}&key=${id}&layer=${layer}&page=${pageId}&type=${pageType}` +
      // crossword: grid from the server, answers withheld until submit
      (pageType === "crossword_puzzle" ? "&layout=1" : "") +
      // case chat answers (Justify / Bed Side Clinic / Predict & Prevent) stay on the server
      "&hide_answers=1",
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  ).then((res) => res.json());
}

export function getDepDiveSummarizeData(
  layer,
  id,
  pageId,
  data,
  token,
  deepDiveSummarizeType
) {
  return fetch(
    GET_DEEP_DIVE_AND_SUMMARIZE_URL +
      `?key=${id}&layer=${layer}&page=${pageId}&type=${deepDiveSummarizeType}`,
    {
      method: "POST",
      body: JSON.stringify(data),
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    }
  ).then((res) => res.json());
}

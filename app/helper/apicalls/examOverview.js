import { EXAM_OVERVIEW_DATA_API } from "../apiurls/apiurls";

export default async function getExamOverviewData(token, id, layer, key, page) {
  return await fetch(
    `${
      EXAM_OVERVIEW_DATA_API +
      `?course=${id}` +
      `${layer ? `&layer=${layer}` : ""}` +
      `${key ? `&key=${key}` : ""}` +
      `${page ? `&page=${page}` : ""}`
    }`,
    {
      method: "GET",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    }
  );
}

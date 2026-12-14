import {
  GET_PAGES_MARKDOWN_DATA,
  TEST_SERIES_COMPLETION_STATUS_URL,
  TEST_SERIES_GET_ANSWERS_URL,
  TEST_SERIES_SUBMISSION_URL,
  TEST_SERIES_TIME_SPEND_URL,
} from "../../apiurls/apiurls";

export default async function getTestSeriesData(
  course,
  currentlayer,
  id,
  pageId,
  pageType,
  token
) {
  return await fetch(
    GET_PAGES_MARKDOWN_DATA +
      `?course=${course}&layer=${currentlayer}&key=${id}&page=${pageId}&type=${pageType}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );
}

export async function testSeriesSubmission(data, layer, id, token) {
  return await fetch(`${TEST_SERIES_SUBMISSION_URL}?layer=${layer}&key=${id}`, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

export async function testSeriesCompletion(layer, id, pageId, token) {
  return await fetch(
    `${TEST_SERIES_COMPLETION_STATUS_URL}?layer=${layer}&key=${id}&page=${pageId}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    }
  );
}

export async function testSeriesGetAnswersApi(
  course,
  layer,
  id,
  pageId,
  token
) {
  return await fetch(
    `${TEST_SERIES_GET_ANSWERS_URL}?course=${course}&layer=${layer}&key=${id}&page=${pageId}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    }
  );
}

export async function testSeriesTimeSpend(data, currentlayer, layerKey, token) {
  return await fetch(
    `${TEST_SERIES_TIME_SPEND_URL}?layer=${currentlayer}&key=${layerKey}`,
    {
      method: "POST",
      body: JSON.stringify(data),
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    }
  );
}

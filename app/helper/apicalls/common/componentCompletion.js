import {
  COMPONENT_COMPLETION_URL,
  GET_COMPONENT_COMPLETIONS_STATUS_LAYER1,
  GET_COMPONENT_COMPLETIONS_STATUS_LAYER2,
  GET_COMPONENT_COMPLETIONS_STATUS_LAYER3,
  GET_COMPONENT_COMPLETIONS_STATUS_SUBJECT_PAGE,
  GET_COMPONENT_COMPLETIONS_STATUS_YEAR_PAGE,
  LAYER1_TIME_SPENT_COMPLETION,
  LAYER1_TIME_SPENT_CREATE,
  LAYER2_TIME_SPENT_COMPLETION,
  LAYER2_TIME_SPENT_CREATE,
  LAYER3_TIME_SPENT_COMPLETION,
  LAYER3_TIME_SPENT_CREATE,
  SUBJECT_TIME_SPENT_COMPLETION,
  SUBJECT_TIME_SPENT_CREATE,
} from "../../apiurls/apiurls";

export default async function componentCompletionApi(
  key,
  layer,
  componentId,
  token
) {
  return await fetch(
    `${COMPONENT_COMPLETION_URL}?key=${key}&layer=${layer}&component=${componentId}`,
    {
      method: "POST",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    }
  );
}

export async function getComponentCompletionStatus(key, layer, token) {
  const url =
    layer == "subject"
      ? GET_COMPONENT_COMPLETIONS_STATUS_SUBJECT_PAGE
      : layer == "layer1"
      ? GET_COMPONENT_COMPLETIONS_STATUS_LAYER1
      : layer == "layer2"
      ? GET_COMPONENT_COMPLETIONS_STATUS_LAYER2
      : layer == "layer3"
      ? GET_COMPONENT_COMPLETIONS_STATUS_LAYER3
      : GET_COMPONENT_COMPLETIONS_STATUS_YEAR_PAGE;

  const finalUrl = `${url}?key=${key}&layer=${layer}`;

  return await fetch(`${finalUrl}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

export async function getComponentCompletionStatusData(
  has_3_layers,
  key,
  layer,
  token
) {
  const url = has_3_layers
    ? layer == "subject"
      ? GET_COMPONENT_COMPLETIONS_STATUS_SUBJECT_PAGE
      : layer == "layer1"
      ? GET_COMPONENT_COMPLETIONS_STATUS_LAYER1
      : layer == "layer2"
      ? GET_COMPONENT_COMPLETIONS_STATUS_LAYER2
      : layer == "layer3"
      ? GET_COMPONENT_COMPLETIONS_STATUS_LAYER3
      : GET_COMPONENT_COMPLETIONS_STATUS_YEAR_PAGE
    : layer == "subject"
    ? GET_COMPONENT_COMPLETIONS_STATUS_LAYER1
    : // : layer == "layer1"
    // ? GET_COMPONENT_COMPLETIONS_STATUS_LAYER1
    layer == "layer2"
    ? GET_COMPONENT_COMPLETIONS_STATUS_LAYER2
    : layer == "layer3"
    ? GET_COMPONENT_COMPLETIONS_STATUS_LAYER3
    : GET_COMPONENT_COMPLETIONS_STATUS_YEAR_PAGE;

  const finalUrl = `${url}?key=${key}&layer=${layer}`;

  return await fetch(`${finalUrl}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

export async function getComponentCompletionStatusYearData(key, layer, token) {
  const url = GET_COMPONENT_COMPLETIONS_STATUS_YEAR_PAGE;

  const finalUrl = `${url}?key=${key}&layer=${layer}`;

  return await fetch(`${finalUrl}`, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

export async function getComponentCompletionAndTimeSpend(layer, token, data) {
  const url =
    layer == "subject"
      ? SUBJECT_TIME_SPENT_CREATE
      : layer == "layer1"
      ? LAYER1_TIME_SPENT_CREATE
      : layer == "layer2"
      ? LAYER2_TIME_SPENT_CREATE
      : layer == "layer3"
      ? LAYER3_TIME_SPENT_CREATE
      : SUBJECT_TIME_SPENT_CREATE;

  const finalUrl = `${url}`;

  return await fetch(`${finalUrl}`, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

export async function getComponentCompletion(layer, token, data) {
  const url =
    layer == "subject"
      ? SUBJECT_TIME_SPENT_COMPLETION
      : layer == "layer1"
      ? LAYER1_TIME_SPENT_COMPLETION
      : layer == "layer2"
      ? LAYER2_TIME_SPENT_COMPLETION
      : layer == "layer3"
      ? LAYER3_TIME_SPENT_COMPLETION
      : SUBJECT_TIME_SPENT_COMPLETION;

  const finalUrl = `${url}`;

  return await fetch(`${finalUrl}`, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

import {
  CONVERSATION_VALIDATION_URL,
  GET_COMPLETED_DRAGGER_API,
  GET_COMPLETED_PUZZLE_API,
  GET_PUZZLE_DRAGGER_RESULT,
  GET_PUZZLE_RESULT,
  SUBMIT_PUZZLE,
  SUBMIT_PUZZLE_DRAGGER,
} from "../../apiurls/apiurls";

async function getompletedPuzzleApi(token, id, layer, puzzleId) {
  const response = await fetch(
    GET_COMPLETED_PUZZLE_API +
      `?key=${id}&layer=${layer}&crossword_puzzle=${puzzleId}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch completed puzzle");
  }

  return response.json();
}

async function getompletedDraggerApi(token, id, layer, puzzleId) {
  const response = await fetch(
    GET_COMPLETED_DRAGGER_API +
      `?key=${id}&layer=${layer}&crossword_dragger=${puzzleId}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch completed puzzle");
  }

  return response.json();
}

async function getdPuzzleResultApi(token, id, layer, puzzleId) {
  const response = await fetch(
    GET_PUZZLE_RESULT +
      `?key=${id}&layer=${layer}&crossword_puzzle=${puzzleId}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch puzzle result");
  }

  return response.json();
}

async function getDraggerResultApi(token, id, layer, puzzleId) {
  const response = await fetch(
    GET_PUZZLE_DRAGGER_RESULT +
      `?key=${id}&layer=${layer}&crossword_dragger=${puzzleId}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch puzzle result");
  }

  return response.json();
}

async function submitPuzzleApi(data, token) {
  return await fetch(SUBMIT_PUZZLE, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}

async function submitPuzzleDraggerApi(data, token) {
  return await fetch(SUBMIT_PUZZLE_DRAGGER, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
}
export {
  getompletedPuzzleApi,
  getDraggerResultApi,
  getdPuzzleResultApi,
  submitPuzzleApi,
  submitPuzzleDraggerApi,
  getompletedDraggerApi,
};

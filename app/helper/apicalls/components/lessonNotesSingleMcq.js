import { LESSON_NOTES_SINGLE_ON_TIME_MCQ_URL } from "../../apiurls/apiurls";

export default async function getLessonNotesSingleMcqData(
  type,
  layer,
  id,
  token
) {
  return await fetch(
    LESSON_NOTES_SINGLE_ON_TIME_MCQ_URL +
      `?key=${id}&layer=${layer}&type=${type}`,
    {
      method: "GET",
      headers: {
        Authorization: token,
      },
    }
  );
}

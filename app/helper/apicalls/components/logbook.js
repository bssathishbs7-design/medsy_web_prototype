import { LOGBOOK_USER_API } from "../../apiurls/apiurls";

async function logbookGet(path, token) {
  return fetch(`${LOGBOOK_USER_API}${path}`, {
    method: "GET",
    headers: { Authorization: token },
  });
}

export async function getStudentLogbookMe(token) {
  return logbookGet("/me", token);
}

export async function getStudentLogbookCatalog(token) {
  return logbookGet("/catalog", token);
}

export async function getStudentLogbookEntries(token) {
  return logbookGet("/entries", token);
}

export async function getStudentLogbookSignoffs(token) {
  return logbookGet("/signoffs", token);
}

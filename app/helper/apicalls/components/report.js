import { REPORT_PROBLEM } from '../../apiurls/apiurls';

export async function createReport(data, token) {
  return await fetch(REPORT_PROBLEM, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      'Content-Type': 'application/json',
    },
  });
}

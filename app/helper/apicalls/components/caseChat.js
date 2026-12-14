import { CASE_CHAT_URL } from "../../apiurls/apiurls";

// action: start | message | hint | reveal | submit | newCase
async function caseChatApi(action, data, token) {
  const res = await fetch(`${CASE_CHAT_URL}/${action}`, {
    method: "POST",
    body: JSON.stringify(data),
    headers: { Authorization: token, "Content-Type": "application/json" },
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

export { caseChatApi };

import { NEW_NOTE_URL } from '../../apiurls/apiurls';

export default async function createNewNote(layer, id, data, token) {
  return await fetch(NEW_NOTE_URL + `?&layer=${layer}&key=${id}`, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: {
      Authorization: token,
      'Content-Type': 'application/json',
    },
  });
}

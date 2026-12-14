import {
  PREV_NEXT_URL,
  PREV_NEXT_URL_1,
  PREV_NEXT_URL_2,
  PREV_NEXT_URL_SUBJECT,
} from "../../apiurls/apiurls";

export default async function prevNextApi(
  course,
  year,
  subject,
  layer1,
  layer2,
  layer3,
  layerscount,
  has_3_layers,
  token
) {
  const url = has_3_layers
    ? layer1 && layer2 && layer3
      ? `${PREV_NEXT_URL}?layer3=${layer3}&layer2=${layer2}&layer1=${layer1}&subject=${subject}&year=${year}&course=${course}`
      : layer1 && layer2 && !layer3
      ? `${PREV_NEXT_URL_2}?course=${course}&subject=${subject}&layer2=${layer2}`
      : layer1 && !layer2 && !layer3
      ? `${PREV_NEXT_URL_1}?course=${course}&subject=${subject}&layer1=${layer1}`
      : !layer1 && `${PREV_NEXT_URL_SUBJECT}?subject=${subject}`
    : layer1 && layer2
    ? `${PREV_NEXT_URL}?layer3=${layer2}&layer2=${layer1}&subject=${subject}&year=${year}&course=${course}`
    : layer1 && !layer2
    ? `${PREV_NEXT_URL_2}?course=${course}&subject=${subject}&layer2=${layer1}`
    : !layer1 && `${PREV_NEXT_URL_SUBJECT}?subject=${subject}`;

  return await fetch(url, {
    method: "GET",
    headers: {
      Authorization: token,
    },
  });
}

'use client';

export const convertTime = (time) => {
  if (typeof time != 'string' && time) {
    if (time < 60) return `${time} mins`;
    const hr = time / 60;
    const fhr = Math.floor(hr);
    const mins = time % 60;
    const finalmins = mins > 0 ? `${mins} mins` : '';
    return `${fhr} hr ${finalmins}`;
  } else {
    return 0;
  }
};

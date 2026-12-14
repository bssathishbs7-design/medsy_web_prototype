'use client';
import Stories, { useStoryContext } from 'react-insta-stories';

import React, { useRef } from 'react';
import Image1 from '../../public/assests/images/img1.png';
import Image2 from '../../public/assests/images/img2.png';

const FlashCardsStory = () => {
  const elemRef = useRef();
  const stories = [
    { url: Image1.src, background: '#fff', type: 'video' },
    { url: Image2.src },
    { url: Image1.src },
  ];

  return (
    <>
      <Stories.default stories={stories} ref={elemRef} defaultBack />
      <button onClick={() => elemRef.current.next()}>next</button>
    </>
  );
};

export default FlashCardsStory;

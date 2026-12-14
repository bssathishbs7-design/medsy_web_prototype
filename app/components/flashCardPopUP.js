'use client';
import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Modal from '@mui/material/Modal';
import Image from 'next/image';

import CrossIcon from '../../public/assests/svg/crossIcon.svg';
import CrossIconDark from '../../public/assests/svgDark/crossIconDark.svg';
import ViewAnswerIcon from '../../public/assests/svg/newNoteSelected.svg';
import ShareIcon from '../../public/assests/svg/shareIcon.svg';
import SampleImage from '../../public/assests/images/img1.png';

import '../styles/scss/components/flashCardPopUp.scss';
import { useTheme } from './themeContent';

const SingleMcq = dynamic(() => import('../components/SingleMcq'), { ssr: false });
const FlashCardStory = dynamic(() => import('../components/flashCardsStory'), { ssr: false });

const FlashCardPopUP = ({ open, setopen }) => {
  const [flashCardSwitch, setflashCardSwitch] = useState(0);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    setflashCardSwitch(3);
  }, [open]);

  return (
    <Modal
      open={open}
      onClose={() => setopen(false)}
      className='flash-card-modal'
      style={{ backdropFilter: 'blur(7px)' }}
    >
      <div className='flashcard-container d-flex-col'>
        <div className='flashcard-header-container d-flex-jb'>
          <div className='flashcard-header-title'>Did you know?</div>
          <Image
            src={theme==='dark'?CrossIconDark:CrossIcon}
            alt='alt'
            width={16}
            height={16}
            onClick={() => setopen(false)}
          />
        </div>
        <div className='flashcard-content-container'>
          <div className='flashcard-content'>
            {flashCardSwitch == 0 && (
              <span>
                Lorem ipsum dolor sit, amet consectetur adipisicing elit. Nulla
                amet nesciunt praesentium aliquam veniam assumenda velit enim
                dignissimos maiores dolorem, temporibus nihil laboriosam?
                Debitis placeat molestias cumque, iste alias deleniti?
              </span>
            )}
            {flashCardSwitch == 1 && <SingleMcq />}
            {flashCardSwitch == 2 && (
              <div className='flashcard-3-container'>
                <Image
                  src={SampleImage}
                  alt='alt'
                  width={0}
                  height={0}
                  className='flashcard-3-container-img'
                />
                <div className='flashcard-3-container-body d-flex-col gap-8'>
                  <span className='flashcard-3-container-body-title'>
                    Title
                  </span>
                  <span className='flashcard-3-container-body-content'>
                    Lorem ipsum dolor sit amet, consectetur adipisicing elit.
                    Aliquam cum non minus dolores incidunt voluptate possimus
                    tempora aliquid modi, reiciendis quisquam assumenda magni
                    eum necessitatibus aspernatur. Fugiat eos quod accusantium.
                  </span>
                </div>
              </div>
            )}
          </div>
          {flashCardSwitch == 3 && <FlashCardStory />}
        </div>
        <div className='flashcard-footer-container'>
          <div className='flashcard-footer-top-container d-flex-jb'>
            <div className='flashcard-footer-top-container-btn d-flex gap-8 cursor-ptr'>
              <Image src={ViewAnswerIcon} alt='alt' width={16} height={16} />
              <span>View Answer</span>
            </div>
            <div className='flashcard-footer-top-container-btn d-flex gap-8 cursor-ptr'>
              <Image src={ShareIcon} alt='alt' width={16} height={16} />
              <span>Share</span>
            </div>
          </div>
          <div className='flashcard-footer-bottom-container d-flex gap-8 cursor-ptr'>
            <input type='checkbox' name='' id='' />
            <span>Disable for this session</span>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default FlashCardPopUP;

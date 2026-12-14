'use client';
import React from 'react';
import Modal from '@mui/material/Modal';
import Image from 'next/image';
import '../styles/scss/components/componentRestrictionPopup.scss';
import externalLinkIcon from '../../public/assests/svg/externalLinkIcon.svg';

const ComponentRestrictionPopup = ({
  componentRestriction,
  setComponentRestriction,
  goToLocation,
}) => {
  return (
    <Modal
      open={componentRestriction}
      onClose={() => setComponentRestriction(false)}
      className='d-flex-full d-flex-al'
    >
      <div className='component-restriction-popup d-flex-col gap-16'>
        <span className='restriction-text'>
          To Access This Component Please Redirect To That Topic
        </span>
        <div className='popup-footer1 d-flex gap-8'>
          <span
            className='popup-button1 d-flex-al gap-16 cursor-ptr'
            onClick={goToLocation}
          >
            <Image src={externalLinkIcon} alt='link' height={16} width={16} />
            Redirect to subtopic
          </span>
        </div>
      </div>
    </Modal>
  );
};

export default ComponentRestrictionPopup;

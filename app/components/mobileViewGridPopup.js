'use client';

import dynamic from 'next/dynamic';
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import CrossIcon from '../../public/assests/svg/crossIcon.svg';
import CrossIconDark from '../../public/assests/svgDark/crossIconDark.svg';
import gridIcon from '../../public/assests/svg/gridIcon.svg';
import gridActiveIcon from '../../public/assests/svg/gridActiveIcon.svg';
import listActiveIcon from '../../public/assests/svg/listActiveIcon.svg';
import listIcon from '../../public/assests/svg/listViewIcon.svg';
import '../styles/scss/components/mobileViewGridPopup.scss';
const Radio = dynamic(() => import('@mui/material/Radio'), { ssr: false });
const Drawer = dynamic(() => import('@mui/material/Drawer'), { ssr: false });
import { useTheme } from './themeContent';

export default function MobileViewGridPopup({
  open,
  setOpen,
  isGrid,
  setIsGrid,
}) {
  const handleClose = () => setOpen((prev) => !prev);
  const [selectedValue, setSelectedValue] = useState('');
  const { theme, toggleTheme } = useTheme();

  const handleChange = (event) => {
    setSelectedValue(event.target.value);
  };

  const handleApply = (e) => {
    e.preventDefault();
    if (selectedValue === 'grid') {
      setIsGrid(true);
      handleClose();
    } else {
      setIsGrid(false);
      handleClose();
    }
  };
  const controlProps = (item) => ({
    onChange: handleChange,
    checked: selectedValue === item,
    value: item,
    name: 'color-radio-button-demo',
    inputProps: { 'aria-label': item },
  });
  useEffect(() => {
    if (isGrid) {
      setSelectedValue('grid');
    } else {
      setSelectedValue('list');
    }
  }, [isGrid]);

  return (
    <div>
      <Drawer
        anchor={'bottom'}
        open={open}
        onClose={handleClose}
        className='mobile-view-model cursor-ptr d-flex-al'
      >
        <div className='model-main'>
          <div className='model-header d-flex-jb'>
            <p className='opt-text'>options</p>
            <Image
              src={theme === 'dark' ? CrossIconDark : CrossIcon}
              alt='close'
              onClick={handleClose}
              height={16}
              width={16}
            />
          </div>
          <div className='option-items d-flex-col gap-8'>
            <div className='view-type d-flex-col gap-8'>
              <p className='title-text'>view</p>
              <div className='check-radio d-flex-col'>
                <div
                  className={`radio-item d-flex-al gap-8 ${
                    selectedValue === 'grid' ? 'active' : ''
                  }`}
                >
                  <Radio
                    {...controlProps('grid')}
                    style={{
                      color:
                        selectedValue === 'grid'
                          ? 'var(--primaryButtonTextColor)'
                          : null,
                    }}
                  />
                  <div className='d-flex-al gap-8'>
                    <Image
                      src={selectedValue === 'grid' ? gridActiveIcon : gridIcon}
                      alt='grid'
                      height={16}
                      width={16}
                    />
                    <p>Grid</p>
                  </div>
                </div>
                <div
                  className={`radio-item d-flex-al gap-8 ${
                    selectedValue === 'list' ? 'active' : ''
                  }`}
                >
                  <Radio
                    {...controlProps('list')}
                    style={{
                      color:
                        selectedValue === 'list'
                          ? 'var(--primaryButtonTextColor)'
                          : null,
                    }}
                  />
                  <div className='d-flex-al gap-8'>
                    <Image
                      src={selectedValue === 'list' ? listActiveIcon : listIcon}
                      alt='list'
                      height={16}
                      width={16}
                    />
                    <p>List</p>
                  </div>
                </div>
              </div>
            </div>
            <div className='apply-btn-div'>
              <button className='apply-btn' onClick={handleApply}>
                Apply
              </button>
            </div>
          </div>
        </div>
      </Drawer>
    </div>
  );
}

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { styled } from '@mui/material/styles';
import Cookies from 'js-cookie';
import CrossIcon from '../../public/assests/svg/crossIcon.svg';
import CrossIconDark from '../../public/assests/svgDark/crossIconDark.svg';
import DeleteIcon from '../../public/assests/svg/deleteIcon.svg';
import { deleteSelfNotesData } from '../helper/apicalls/notes';
import { deleteSavedNotesData } from '../helper/apicalls/common/saveNotes';
import '../styles/scss/components/confirmDeletePopup.scss';
import { useTheme } from './themeContent';

const Modal = dynamic(() => import('@mui/material/Modal'), { ssr: false });
const Drawer = dynamic(() => import('@mui/material/Drawer'), { ssr: false });
const Loader = dynamic(() => import('../loading'), { ssr: false });
const ToolTipAndLink = dynamic(() => import('./toolTipAndLink'), { ssr: false });


export default function ConfirmDeletePopup({
  open,
  setOpen,
  val,
  handleRefresh,
  savedNotes,
}) {
  const [isLoading, setIsLoading] = useState(false);
  const token = Cookies.get('token');
  const { theme, toggleTheme } = useTheme();

  const deleteNotes = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    handleRefresh((prev) => !prev);
    try {
      let res = '';
      if (savedNotes) {
        res = await deleteSavedNotesData(val.id, token);
      } else {
        res = await deleteSelfNotesData(val.id, token);
      }
      if (res.ok) {
        return res.json();
      }
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
      setOpen(false);
    }
  };
  const handleClose = () => setOpen(false);

  return isLoading ? (
    <Loader />
  ) : (
    <div>
      <Modal
        keepMounted
        open={open}
        onClose={handleClose}
        style={{ backdropFilter: 'blur(7px)', zIndex: '1600' }}
        className='modal-container cursor-ptr'
      >
        <div className='popup-inner-container'>
          <div className='title-top-div d-flex-jb'>
            <div className='title'>
              <p className='title-name'>Confirm Delete</p>
            </div>
            <div className='close-icon'>
              <Image
                src={theme === 'dark' ? CrossIconDark : CrossIcon}
                width={24}
                height={24}
                alt='Close'
                onClick={handleClose}
                className='cursor-ptr'
              />
            </div>
          </div>
          <div className='delete-content d-flex'>
            <div className='notes-title'>
              {savedNotes ? (
                <>
                  Do you want to delete
                  <span> {val?.type}</span> ?
                </>
              ) : (
                <ToolTipAndLink
                  value={
                    <>
                      Do you want to delete
                      <span> {val?.title}</span> ?
                    </>
                  }
                  zIndex={2000}
                />
              )}
            </div>
          </div>
          <div className='delete-btn-div d-flex'>
            <button
              className='delete-btn cursor-ptr d-flex'
              onClick={(e) => deleteNotes(e)}
            >
              <Image src={DeleteIcon} alt='delete' width={20} height={20} />
              <p className='delete'>Delete</p>
            </button>
          </div>
        </div>
      </Modal>
      <Drawer
        anchor={'bottom'}
        open={open}
        onClose={handleClose}
        className='mobile-view-model cursor-ptr d-flex-al'
        style={{ borderTopLeftRadius: '20px', borderTopRightRadius: '20px' }}
      >
        <div className='popup-inner-container'>
          <div className='title-top-div d-flex-jb'>
            <div className='title'>
              <p className='title-name'>Confirm Delete</p>
            </div>
            <div className='close-icon'>
              <Image
                src={theme === 'dark' ? CrossIconDark : CrossIcon}
                width={24}
                height={24}
                alt='Close'
                onClick={handleClose}
                className='cursor-ptr'
              />
            </div>
          </div>
          <div className='delete-content d-flex'>
            <div className='notes-title'>
              {savedNotes ? (
                <>
                  Do you want to delete
                  <span> {val?.type}</span> ?
                </>
              ) : (
                <ToolTipAndLink
                  value={
                    <>
                      Do you want to delete
                      <span> {val?.title}</span> ?
                    </>
                  }
                  zIndex={2000}
                />
              )}
            </div>
          </div>
          <div className='delete-btn-div d-flex'>
            <button
              className='delete-btn cursor-ptr d-flex'
              onClick={(e) => deleteNotes(e)}
            >
              <Image src={DeleteIcon} alt='delete' width={20} height={20} />
              <p className='delete'>Delete</p>
            </button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}

const PopupBody = styled('div')``;

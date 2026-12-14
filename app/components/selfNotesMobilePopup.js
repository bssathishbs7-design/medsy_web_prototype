'use client';
import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import '../styles/scss/components/newnotesPopUp.scss';
import '../styles/scss/components/noteMenu.scss';
import Image from 'next/image';
import { updateSelfNotesData, createNewNote } from '../helper/apicalls/notes';
import { usePathname, useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { useTheme } from './themeContent';

import CrossIcon from '../../public/assests/svg/crossIcon.svg';
import CrossIconDark from '../../public/assests/svgDark/crossIconDark.svg';
import ThreeDotMenuIcon from '../../public/assests/svg/threeDotsMenu.svg';
import ThreeDotMenuIconDark from '../../public/assests/svgDark/threeDotsMenuDark.svg';
import DeleteIcon from '../../public/assests/svg/deleteIcon.svg';
import EditIcon from '../../public/assests/svg/notesIcon.svg';
const Loader = dynamic(() => import('../loading'), { ssr: false });
const ConfirmDeletePopup = dynamic(() => import('./confirmDeletePopup'), { ssr: false });
const ToolTipAndLink = dynamic(() => import('./toolTipAndLink'), { ssr: false });
const Popper = dynamic(() => import('@mui/material/Popper'), { ssr: false });
const Drawer = dynamic(() => import('@mui/material/Drawer'), { ssr: false });
import {styled} from '@mui/system';


export default function SelfNotesMobilePopUp({
  open,
  setOpen,
  val,
  handleRefresh,
  view,
  setView,
  newNote,
  setOpenLoginIndicationPopup,
  fullScreenRef,
}) {
  const token = Cookies.get('token');
  const [title, setTitle] = useState(val ? val.title : '');
  const [content, setContent] = useState(val ? val.notes_content : '');
  const [isLoading, setIsLoading] = useState(false);
  const [anchor, setAnchor] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const path = usePathname();
  const router = useRouter();
  const currpath = path.split('/').filter((v) => v != '');
  const { theme, toggleTheme } = useTheme();
  const [haveNotes, setHaveNotes] = useState(true);
  const [saved, setSaved] = useState(false);
  const [notesAction, setNotesAction] = useState('');
  const mobileAnchorRef = useRef(null);
  const mobilePopupRef = useRef(null);
  const goToLocation = (e) => {
    const updatedPath = path.replace('notes', 'learn');
    router.push(`${updatedPath}/${val?.path}`);
    setOpen(e);
  };

  const handleMenuClickMobile = (event) => {
    event.stopPropagation();
    event.preventDefault();
    setAnchor((prevAnchor) => (prevAnchor ? null : mobileAnchorRef.current));
  };

  const handleEditClick = (event) => {
    event.stopPropagation();
    setView(false);
    setAnchor(null);
  };

  const createNotes = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    if (!token) {
      setOpenLoginIndicationPopup(true);
      return;
    }

    try {
      if ((title, content, currpath)) {
        const data = {
          title: title,
          notes_content: content,
        };
        const res = await createNewNote(
          currpath[currpath?.length - 1],
          data,
          token
        );
        if (res.ok) {
          setNotesAction('Created');
          setSaved(true);
          setTitle('');
          setContent('');
        }
      }
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
      setOpen(e);
    }
  };

  const updateSelfNotes = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    handleRefresh((prev) => !prev);

    try {
      const updatedNote = {
        title: title,
        notes_content: content,
        date: '',
      };

      const res = await updateSelfNotesData(val?.id, updatedNote, token);

      if (res) {
        setNotesAction('Updated');
        setSaved(true);
        // const responseData = await res.json();
      }
    } catch (error) {
      console.error('Error updating note:', error);
    } finally {
      setIsLoading(false);
      setOpen(e);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        mobilePopupRef.current &&
        !mobilePopupRef.current.contains(event.target)
      ) {
        setAnchor(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (title && content) {
      setHaveNotes(false);
    } else {
      setHaveNotes(true);
    }
  }, [title, content]);

  return isLoading ? (
    <Loader />
  ) : (
    <div>
      <Drawer
        anchor={'bottom'}
        open={open}
        onClose={(e) => setOpen(e)}
        container={fullScreenRef?.current}
        disablePortal={false}
        className='mobile-view-popup cursor-ptr d-flex-al'
      >
        <div
          className='popup-inner-container'
          onClick={(e) => e.stopPropagation()}
        >
          {saved && (
            <SaveSuccessPopUp
              open={saved}
              setopen={setSaved}
              fullScreenRef={fullScreenRef}
              notesValue={notesAction}
            />
          )}
          <div className='popup-main-container'>
            <div className='popup-header'>
              <div className='popup-header-top-container d-flex-col'>
                <div className='popup-header-top-container-1 d-flex-jb'>
                  {view ? (
                    <div className='notes-content'>
                      <ToolTipAndLink value={title} />
                    </div>
                  ) : (
                    <input
                      type='text'
                      className='popup-header-title'
                      placeholder='Enter title'
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                      }}
                    />
                  )}
                  <div className='popup-header-icons-container d-flex'>
                    {newNote ? null : (
                      <div className='menu-icon'>
                        <Image
                          src={
                            theme === 'dark'
                              ? ThreeDotMenuIconDark
                              : ThreeDotMenuIcon
                          }
                          width={16}
                          height={16}
                          alt='Menu'
                          className='cursor-ptr'
                          ref={mobileAnchorRef}
                          onClick={handleMenuClickMobile}
                        />
                        <Popper
                          open={Boolean(anchor)}
                          anchorEl={anchor}
                          placement='bottom-end'
                          style={{ zIndex: 1500 }}
                        >
                          <PopupBody ref={mobilePopupRef}>
                            <div className='popup-menu cursor-ptr d-flex-col'>
                              {view ? (
                                <div
                                  className='edit-menu d-flex '
                                  onClick={handleEditClick}
                                >
                                  <Image src={EditIcon} alt='edit' />
                                  <p className='edit'>Edit</p>
                                </div>
                              ) : null}
                              <div
                                className='delete-menu d-flex '
                                onClick={() => {
                                  setDeleteOpen(true);
                                  setAnchor(null);
                                }}
                              >
                                <Image src={DeleteIcon} alt='delete' />
                                <p className='delete'>Delete</p>
                              </div>
                            </div>
                          </PopupBody>
                        </Popper>
                      </div>
                    )}
                    <div className='close-icon'>
                      <Image
                        src={theme === 'dark' ? CrossIconDark : CrossIcon}
                        width={16}
                        height={16}
                        alt='Close'
                        onClick={(e) => setOpen(e)}
                        className='cursor-ptr'
                      />
                    </div>
                    <ConfirmDeletePopup
                      open={deleteOpen}
                      setOpen={setDeleteOpen}
                      val={val}
                      handleRefresh={handleRefresh}
                    />
                  </div>
                </div>
                <p className='popup-header-date'> {val?.date}</p>
              </div>
            </div>

            {view ? (
              <textarea value={content} disabled></textarea>
            ) : (
              <textarea
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                }}
              ></textarea>
            )}

            <div className='popup-footer d-flex gap-8'>
              {view ? null : (
                <button
                  className={`popup-button ${haveNotes ? 'disabled' : ''}`}
                  onClick={newNote ? createNotes : updateSelfNotes}
                  disabled={haveNotes}
                >
                  Save
                </button>
              )}
              {newNote ? null : (
                <span className='popup-button' onClick={goToLocation}>
                  Go to Location
                </span>
              )}
            </div>
          </div>
        </div>
      </Drawer>
    </div>
  );
}

const PopupBody = styled('div')``;

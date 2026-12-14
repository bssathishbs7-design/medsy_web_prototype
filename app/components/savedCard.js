"use client";

import dynamic from "next/dynamic";
import React, { useState, useRef, useEffect } from "react";
import "../styles/scss/components/savedCard.scss";
import "../styles/scss/components/savePopupMenu.scss";
import rigthActiveArrow from "../../public/assests/svg/rightArrowActive.svg";
import DarkRightArrow from "../../public/assests/svg/arrowDarkIcon.svg";
import Image from "next/image";
import ThreeDotsIcon from "../../public/assests/svg/threeDotsMenu.svg";
import ThreeDotsIconDark from "../../public/assests/svgDark/threeDotsMenuDark.svg";
import DeleteIcon from "../../public/assests/svg/deleteIcon.svg";
import SavedPopup from "../components/savedViewPopup";
import ConfirmDeletePopup from "./confirmDeletePopup";
import arrowlight from "../../public/assests/svg/arrowIconLight.svg";
import { updateSavedNotesData } from "../helper/apicalls/common/saveNotes";
import SavedMobileViewPopup from "../components/savedMobileViewPopup";
import Cookies from "js-cookie";
import { useTheme } from "./themeContent";

const Loader = dynamic(() => import("../loading"), { ssr: false });
const Popper = dynamic(() => import("@mui/material/Popper"), { ssr: false });
import { styled } from "@mui/system";

const SavedCard = ({ val, handleRefresh, isGrid }) => {
  const token = Cookies.get("token");
  const [anchor, setAnchor] = useState(null);
  const [anchor2, setAnchor2] = useState(null);
  const anchorRef = useRef(null);
  const anchorRef2 = useRef(null);
  const popupRef = useRef(null);
  const popupRef2 = useRef(null);
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notesContent, setNotesContent] = useState("");
  const [notesTopic, setNotesTopic] = useState([]);
  const [savedTypes, setSavedTypes] = useState([
    { key: "RevisedLater", name: "Revise later" },
    { key: "Important", name: "Important" },
    { key: "Reference", name: "Reference" },
    { key: "Snapshot", name: "Snapshot" },
  ]);
  const { theme, toggleTheme } = useTheme();

  const handleClose = (e) => {
    e.stopPropagation();
    setOpen(false);
  };

  const handleMenuClick = (event) => {
    event.stopPropagation();
    if (anchor2) {
      setAnchor((prevAnchor) => (prevAnchor ? null : anchorRef.current));
      setAnchor2((prevAnchor) => (prevAnchor ? null : anchorRef2.current));
    } else {
      setAnchor((prevAnchor) => (prevAnchor ? null : anchorRef.current));
    }
  };

  const handleMenuClick2 = (event) => {
    event.stopPropagation();
    setAnchor2((prevAnchor) => (prevAnchor ? null : anchorRef2.current));
  };

  const handleCardClick = () => {
    if (!isDeleting) {
      setOpen(true);
    }
  };

  const handleUpdate = async (type, event) => {
    event.stopPropagation();
    setIsLoading(true);
    const data = {
      type: type,
    };
    try {
      const response = await updateSavedNotesData(val?.id, data, token);
      setAnchor(null);
      setAnchor2(null);
      handleRefresh((prev) => !prev);
      setIsLoading(false);
      return response.json();
    } catch (error) {
      setIsLoading(false);
      return error;
    }
  };

  const handleCloseDeletePopups = () => {
    setDeleteOpen(false);
    setIsDeleting(false);
  };
  const handleDeleteClick = (event) => {
    event.stopPropagation();
    setIsDeleting(true);
    setDeleteOpen(true);
    setAnchor(null);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      const isInMainPopup =
        (popupRef.current && popupRef.current.contains(event.target)) ||
        (anchorRef.current && anchorRef.current.contains(event.target));
      const isInNestedPopup =
        (popupRef2.current && popupRef2.current.contains(event.target)) ||
        (anchorRef2.current && anchorRef2.current.contains(event.target));

      if (!isInMainPopup && !isInNestedPopup) {
        setAnchor(null);
        setAnchor2(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (val && val?.content) {
      const notes = val?.notes?.[0];

      if (val.content === "main_content" && notes?.main_content) {
        let valueNotes = "";
        notes.main_content.forEach((item) => {
          if (item && typeof item === "object") {
            Object.entries(item).forEach(([key, value]) => {
              valueNotes += `  ${value}`;
            });
          }
        });
        setNotesContent(valueNotes);
      } else if (notes && typeof notes === "object") {
        let valueNotes = "";
        Object.entries(notes).forEach(([key, value]) => {
          valueNotes += ` ${value}`;
        });
        setNotesContent(valueNotes);
      }
    } else if (val) {
      const notes = val?.notes;
      let notesValue = "";

      if (Array.isArray(notes)) {
        notes.forEach((object) => {
          if (object && typeof object === "object") {
            Object.entries(object).forEach(([key, value]) => {
              if (key === "main_content" && Array.isArray(value)) {
                value.forEach((item) => {
                  if (item && typeof item === "object") {
                    Object.entries(item).forEach(([subKey, subValue]) => {
                      notesValue += `  ${subValue}`;
                    });
                  }
                });
              } else {
                notesValue += `  ${value}`;
              }
            });
          }
        });
      } else if (notes && typeof notes === "object") {
        Object.entries(notes).forEach(([key, value]) => {
          notesValue += `  ${value}`;
        });
      }

      setNotesContent(notesValue);
    }

    if (val && val?.path_name) {
      const pathArray = val?.path_name?.split("/");
      setNotesTopic(pathArray.slice(-3, -1));
    }
  }, []);

  const plainTextContent = notesContent
    .replace(/#\s?/g, "")
    .replace(/## /g, "")
    .replace(/### /g, "")
    .replace(/\*\*(.*?)\*\*/g, "$1");

  return isLoading ? (
    <Loader />
  ) : (
    <div className="saved-card d-flex-jb d-flex-col" onClick={handleCardClick}>
      <div className="title-div d-flex-jb">
        <button className="type-btn cursor-ptr">{val?.type}</button>
        <div
          className="saved-title-menu"
          ref={anchorRef}
          onClick={handleMenuClick}>
          <Image
            onClick={handleMenuClick}
            src={theme === "dark" ? ThreeDotsIconDark : ThreeDotsIcon}
            alt="menu"
          />
        </div>
        <Popper
          open={Boolean(anchor)}
          anchorEl={anchor}
          placement="bottom-end"
          onClose={() => setAnchor(null)}>
          <div className="popup" onClick={(e) => e.stopPropagation()}>
            <PopupBody>
              <div
                className="menu-1 cursor-ptr d-flex-al d-flex-col"
                ref={popupRef}>
                <div
                  className="move-menu d-flex-al gap-8 cursor-ptr w-100"
                  onClick={handleMenuClick2}
                  onMouseEnter={handleMenuClick2}
                  ref={anchorRef2}>
                  <Image src={arrowlight} alt="arrow" height={16} width={16} />
                  <p className="menu">Move to</p>
                  <Image
                    src={DarkRightArrow}
                    alt="right"
                    height={16}
                    width={16}
                  />
                </div>
                <Popper
                  open={Boolean(anchor2)}
                  anchorEl={anchor2}
                  placement="right-start"
                  onClose={() => setAnchor2(null)}>
                  <div className="popup" onClick={(e) => e.stopPropagation()}>
                    <PopupBody>
                      <div
                        className="menu-1 cursor-ptr d-flex-al d-flex-col"
                        ref={popupRef2}>
                        {savedTypes &&
                          savedTypes?.map((saved, ind) => {
                            if (saved?.key === val?.type) {
                              return;
                            }
                            return (
                              <div
                                className="move-menu d-flex-al cursor-ptr w-100"
                                onClick={(event) => {
                                  handleUpdate(saved?.key, event);
                                }}
                                key={ind}>
                                <p className="menu">{saved?.name}</p>
                              </div>
                            );
                          })}
                        {/* <div
                          className='move-menu d-flex-al cursor-ptr w-100'
                          onClick={(event) => {
                            handleUpdate('RevisedLater', event);
                          }}
                        >
                          <p className='menu'>Revise later</p>
                        </div>

                        <div
                          className='move-menu d-flex-al cursor-ptr w-100'
                          onClick={(event) => handleUpdate('Important', event)}
                        >
                          <p className='menu'>Important</p>
                        </div>

                        <div
                          className='move-menu d-flex-al cursor-ptr w-100'
                          onClick={(event) => handleUpdate('Reference', event)}
                        >
                          <p className='menu'>Reference</p>
                        </div> */}
                      </div>
                    </PopupBody>
                  </div>
                </Popper>
                <div
                  className="delete-menus d-flex-al cursor-ptr w-100 gap-8"
                  onClick={handleDeleteClick}>
                  <Image src={DeleteIcon} alt="delete" height={16} width={16} />
                  <p className="deletes">Delete</p>
                </div>
              </div>
            </PopupBody>
          </div>
        </Popper>
      </div>

      <div className="desktop">
        <SavedPopup
          open={open}
          setOpen={handleClose}
          close={setOpen}
          val={val}
          handleRefresh={handleRefresh}
        />
      </div>
      <div className="mobile">
        <SavedMobileViewPopup
          open={open}
          setOpen={handleClose}
          val={val}
          handleRefresh={handleRefresh}
        />
      </div>
      <ConfirmDeletePopup
        open={deleteOpen}
        setOpen={handleCloseDeletePopups}
        val={val}
        handleRefresh={handleRefresh}
        savedNotes={true}
      />
      <div className="topic-flow d-flex-al gap-8">
        {notesTopic.map((topic, ind) => {
          const topicPart = topic.split(" ")[0];
          return (
            <div className="topic-div d-flex-al gap-8" key={ind}>
              <span className="content">{topicPart}</span>
              {ind > 0 ? null : (
                <Image
                  src={rigthActiveArrow}
                  alt="arrow"
                  height={20}
                  width={20}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className={isGrid ? "saved-content" : "saved-content-list"}>
        <p>
          {plainTextContent
            .replace(/```json[\s\S]*?```/g, "")
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")}
        </p>
      </div>
      <div className="saved-date">{val?.date}</div>
    </div>
  );
};

export default SavedCard;

const PopupBody = styled("div")``;

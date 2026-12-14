"use client";

import dynamic from "next/dynamic";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";

import "../styles/scss/components/notesCard.scss";
import "../styles/scss/components/noteMenu.scss";
import ThreeDotsIcon from "../../public/assests/svg/threeDotsMenu.svg";
import ThreeDotsIconDark from "../../public/assests/svgDark/threeDotsMenuDark.svg";
import DeleteIcon from "../../public/assests/svg/deleteIcon.svg";
import EditIcon from "../../public/assests/svg/notesIcon.svg";
const ToolTipAndLink = dynamic(() => import("./toolTipAndLink"), {
  ssr: false,
});
const NotesPopUp = dynamic(() => import("./notesPopUp"), { ssr: false });
const ConfirmDeletePopup = dynamic(() => import("./confirmDeletePopup"), {
  ssr: false,
});
const SelfNotesMobilePopUp = dynamic(
  () => import("../components/selfNotesMobilePopup"),
  { ssr: false }
);
const Popper = dynamic(() => import("@mui/material/Popper"), { ssr: false });
import { styled } from "@mui/system";
import { useTheme } from "./themeContent";

const NotesCard = ({ val, handleRefresh, isGrid }) => {
  const [anchor, setAnchor] = useState(null);
  const anchorRef = useRef(null);
  const popupRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const handleMenuClick = (event) => {
    event.stopPropagation();
    setAnchor((prevAnchor) => (prevAnchor ? null : anchorRef.current));
  };

  const handleCardClick = () => {
    if (!isEditing && !isDeleting) {
      setView(true);
      setOpen(true);
    }
  };

  const handleEditClick = (event) => {
    event.stopPropagation();
    setView(false);
    setIsEditing(true);
    setOpen(true);
    setAnchor(null);
  };

  const handleClosePopups = (event) => {
    if (event && event.stopPropagation) {
      event.stopPropagation();
      event.preventDefault();
    }
    setOpen(false);
    setView(false);
    setIsEditing(false);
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
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target) &&
        anchorRef.current &&
        !anchorRef.current.contains(event.target)
      ) {
        setAnchor(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      className="notes-card d-flex-jb d-flex-col"
      onClick={handleCardClick}
      style={{ height: isGrid ? "130px" : "100px" }}>
      <div className="title-div d-flex-jb">
        <ToolTipAndLink value={val?.title} isGrid={isGrid} />
        <div
          className="notes-title-menu"
          ref={anchorRef}
          onClick={handleMenuClick}>
          <Image
            src={theme === "dark" ? ThreeDotsIconDark : ThreeDotsIcon}
            alt="menu"
          />
        </div>
        <Popper
          open={Boolean(anchor)}
          anchorEl={anchor}
          placement="bottom-end"
          onClose={() => setAnchor(null)}>
          <div onClick={(e) => e.stopPropagation()}>
            <PopupBody>
              <div className="popup-menu cursor-ptr" ref={popupRef}>
                <div className="edit-menu d-flex" onClick={handleEditClick}>
                  <Image src={EditIcon} alt="edit" />
                  <p className="edit">Edit</p>
                </div>
                <div className="delete-menu d-flex" onClick={handleDeleteClick}>
                  <Image src={DeleteIcon} alt="delete" />
                  <p className="delete">Delete</p>
                </div>
              </div>
            </PopupBody>
          </div>
        </Popper>
      </div>

      {isEditing && open ? (
        <NotesPopUp
          open={open}
          setOpen={handleClosePopups}
          val={val}
          handleRefresh={handleRefresh}
          view={view}
          setView={setView}
          isEditing={true}
        />
      ) : (
        <NotesPopUp
          open={open}
          setOpen={handleClosePopups}
          val={val}
          handleRefresh={handleRefresh}
          view={view}
          setView={setView}
          isEditing={false}
        />
      )}

      {isEditing && open ? (
        <SelfNotesMobilePopUp
          open={open}
          setOpen={handleClosePopups}
          val={val}
          handleRefresh={handleRefresh}
          view={view}
          setView={setView}
        />
      ) : (
        <SelfNotesMobilePopUp
          open={open}
          setOpen={handleClosePopups}
          val={val}
          handleRefresh={handleRefresh}
          view={view}
          setView={setView}
        />
      )}

      <ConfirmDeletePopup
        open={deleteOpen}
        setOpen={handleCloseDeletePopups}
        val={val}
        handleRefresh={handleRefresh}
      />

      <div className={isGrid ? "notes-content" : "notes-content-list"}>
        <ToolTipAndLink value={val?.notes_content} isGrid={isGrid} />
      </div>
      <div className="notes-date">{val?.date}</div>
    </div>
  );
};

export default NotesCard;

const PopupBody = styled("div")``;

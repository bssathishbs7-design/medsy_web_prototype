"use client";

import dynamic from "next/dynamic";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import "../styles/scss/components/newnotesPopUp.scss";
import "../styles/scss/components/noteMenu.scss";
import CrossIcon from "../../public/assests/svg/crossIcon.svg";
import ThreeDotMenuIcon from "../../public/assests/svg/threeDotsMenu.svg";
import ThreeDotMenuIconDark from "../../public/assests/svgDark/threeDotsMenuDark.svg";
import CrossDark from "../../public/assests/svgDark/crossIconDark.svg";
import DeleteIcon from "../../public/assests/svg/deleteIcon.svg";
import EditIcon from "../../public/assests/svg/notesIcon.svg";
import { updateSelfNotesData, createNewNote } from "../helper/apicalls/notes";
import Cookies from "js-cookie";
import { usePathname, useRouter } from "next/navigation";
const ConfirmDeletePopup = dynamic(() => import("./confirmDeletePopup"), {
  ssr: false,
});
const ToolTipAndLink = dynamic(() => import("./toolTipAndLink"), {
  ssr: false,
});
const SaveSuccessPopUp = dynamic(() => import("./saveSuccessPopUp"), {
  ssr: false,
});
const Loader = dynamic(() => import("../loading"), { ssr: false });
const Modal = dynamic(() => import("@mui/material/Modal"), { ssr: false });
import Popper from "@mui/material/Popper";
import { styled } from "@mui/system";

import { useTheme } from "./themeContent";
// import { OpenInBrowserOutlined } from "@mui/icons-material";

export default function NotesPopUp({
  open,
  setOpen,
  val,
  handleRefresh,
  view,
  setView,
  newNote,
  setOpenLoginIndicationPopup,
  fullScreenRef,
  isEditing,
}) {
  const [initialState, setInitialState] = useState(val);
  const [title, setTitle] = useState(val ? val.title : "");
  const [content, setContent] = useState(val ? val.notes_content : "");
  const [isLoading, setIsLoading] = useState(false);
  const [anchor, setAnchor] = useState(null);
  const anchorRef = useRef(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const path = usePathname();
  const router = useRouter();
  const currpath = path.split("/").filter((v) => v != "");
  const token = Cookies.get("token");
  const [haveNotes, setHaveNotes] = useState(true);
  const [saved, setSaved] = useState(false);
  const [notesAction, setNotesAction] = useState("");
  const { theme, toggleTheme } = useTheme();

  const popupRef = useRef(null);
  const goToLocation = (e) => {
    e.stopPropagation();
    const updatedPath = path.replace("notes", "learn");
    router.push(`${updatedPath}/${val?.path}`);
  };

  const handleMenuClick = (event) => {
    event.stopPropagation();
    event.preventDefault();
    setAnchor((prevAnchor) => (prevAnchor ? null : anchorRef.current));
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
          setNotesAction("Created");
          setSaved(true);
          setTitle("");
          setContent("");
        }
      }
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
      // setOpen(e);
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
      };

      const res = await updateSelfNotesData(val?.id, updatedNote, token);

      if (res) {
        setNotesAction("Updated");
        setSaved(true);
      }
    } catch (error) {
      console.error("Error updating note:", error);
    } finally {
      setIsLoading(false);
      // setOpen(e);
    }
  };

  const handleClose = () => {
    setTitle(initialState?.title || "");
    setContent(initialState?.notes_content || "");
    setOpen(false);
  };

  useEffect(() => {
    setInitialState(val || {});
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setAnchor(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (isEditing !== true && !view && open) {
      setTitle("");
      setContent("");
    }
    if (open && isEditing) {
      setTitle(val ? val.title : "");
      setContent(val ? val.notes_content : "");
    }
  }, [open]);

  useEffect(() => {
    if (title.trim() && content.trim()) {
      setHaveNotes(false);
    } else {
      setHaveNotes(true);
    }
  }, [title, content]);

  return isLoading ? (
    <Loader />
  ) : (
    <div>
      {open && (
        <Modal
          keepMounted
          open={open}
          onClose={(e) => handleClose()}
          container={fullScreenRef?.current}
          disablePortal={false}
          style={{ backdropFilter: "blur(7px)", background: "transparent" }}
          className="notes-popup cursor-ptr">
          <div
            className="popup-inner-container"
            onClick={(e) => e.stopPropagation()}>
            {saved && (
              <SaveSuccessPopUp
                open={saved}
                setopen={setSaved}
                fullScreenRef={fullScreenRef}
                notesValue={notesAction}
                parentClosePopup={setOpen}
              />
            )}

            <div className="popup-main-container">
              <div className="popup-header">
                <div className="popup-header-top-container d-flex-col">
                  <div className="popup-header-top-container-1 d-flex-jb">
                    {view ? (
                      <div className="notes-content">
                        <ToolTipAndLink value={title} />
                      </div>
                    ) : (
                      <div className="new-input-container">
                        <div className="popup-header-title-label">
                          New notes
                        </div>
                        <input
                          type="text"
                          className="popup-header-title"
                          placeholder="Enter title"
                          value={title}
                          onChange={(e) => {
                            setTitle(e.target.value);
                          }}
                        />
                      </div>
                    )}
                    <div className="popup-header-icons-container d-flex">
                      {newNote ? null : (
                        <div className="menu-icon">
                          <Image
                            src={
                              theme === "dark"
                                ? ThreeDotMenuIconDark
                                : ThreeDotMenuIcon
                            }
                            width={16}
                            height={16}
                            alt="Menu"
                            className="cursor-ptr"
                            ref={anchorRef}
                            onClick={handleMenuClick}
                          />
                          <Popper
                            open={Boolean(anchor)}
                            anchorEl={anchor}
                            placement="bottom-end"
                            style={{ zIndex: 1500 }}>
                            <PopupBody ref={popupRef}>
                              <div className="popup-menu cursor-ptr d-flex-col">
                                {view ? (
                                  <div
                                    className="edit-menu d-flex "
                                    onClick={handleEditClick}>
                                    <Image src={EditIcon} alt="edit" />
                                    <p className="edit">Edit</p>
                                  </div>
                                ) : null}
                                <div
                                  className="delete-menu d-flex "
                                  onClick={() => {
                                    setDeleteOpen(true);
                                    setAnchor(null);
                                  }}>
                                  <Image src={DeleteIcon} alt="delete" />
                                  <p className="delete">Delete</p>
                                </div>
                              </div>
                            </PopupBody>
                          </Popper>
                        </div>
                      )}
                      <div className="close-icon">
                        <Image
                          src={theme === "dark" ? CrossDark : CrossIcon}
                          width={16}
                          height={16}
                          alt="Close"
                          onClick={(e) => setOpen(false)}
                          className="cursor-ptr"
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
                  <p className="popup-header-date"> {val?.date}</p>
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
                  placeholder="Enter the notes content"></textarea>
              )}

              <div className="popup-footer d-flex gap-8">
                {view ? null : (
                  <button
                    className={`popup-button ${haveNotes ? "disabled" : ""}`}
                    onClick={newNote ? createNotes : updateSelfNotes}
                    disabled={haveNotes}>
                    Save
                  </button>
                )}
                {newNote ? null : (
                  <span
                    className="popup-button"
                    onClick={(e) => {
                      goToLocation(e);
                      setOpen(false);
                    }}>
                    Go to Location
                  </span>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

const PopupBody = styled("div")``;

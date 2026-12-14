"use client";
import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import "../styles/scss/components/savedViewPopup.scss";
import "../styles/scss/components/savePopupMenu.scss";
import CrossIcon from "../../public/assests/svg/crossIcon.svg";
import CrossIconDark from "../../public/assests/svgDark/crossIconDark.svg";
import ThreeDotMenuIcon from "../../public/assests/svg/threeDotsMenu.svg";
import externalLinkIcon from "../../public/assests/svg/externalLinkIcon.svg";
import rigthActiveArrow from "../../public/assests/svg/rightArrowActive.svg";
import Image from "next/image";
import DeleteIcon from "../../public/assests/svg/deleteIcon.svg";
const ConfirmDeletePopup = dynamic(() => import("./confirmDeletePopup"));
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
const ToolTipAndLink = dynamic(() => import("./toolTipAndLink"));
import { useTheme } from "./themeContent";
const Markdown = dynamic(() => import("./commonMarkDownRenderer"));
import Cookies from "js-cookie";

const Modal = dynamic(() => import("@mui/material/Modal"), { ssr: false });
const Popper = dynamic(() => import("@mui/material/Popper"), { ssr: false });
const Tooltip = dynamic(() => import("@mui/material/Tooltip"), { ssr: false });
import { styled } from "@mui/system";

export default function SavedPopup({
  open,
  setOpen,
  close,
  val,
  handleRefresh,
}) {
  const [anchor, setAnchor] = useState(null);
  const anchorRef = useRef(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const path = usePathname();
  const router = useRouter();
  const [notesTopic, setNotesTopic] = useState([]);
  const { theme, toggleTheme } = useTheme();
  const [isSaved, setIsSaved] = useState(true);

  const popupRef = useRef(null);
  const goToLocation = (e) => {
    const now = new Date();
    const expiryDate = new Date(now.getTime() + 10 * 1000);
    const expiryDateContent = new Date(now.getTime() + 50 * 1000);
    // Cookies.remove("pageId");
    // Cookies.remove("page");
    // Cookies.set("page", val?.index);

    // if (val?.content !== null) {

    Cookies.set(
      "pageId",
      val[
        `${val.layer_name
          .replaceAll(" ", "")
          .replace(/^./, (c) => c.toLowerCase())}_page`
      ]
    );
    // }
    setIsSaved(false);
    const updatedPath = path.replace("saved", "learn");
    setOpen(e);
    router.push(`${updatedPath}/${val?.path_url}`);
  };

  const handleMenuClick = (event) => {
    event.stopPropagation();
    event.preventDefault();
    setAnchor((prevAnchor) => (prevAnchor ? null : anchorRef.current));
  };

  useEffect(() => {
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
    if (val && val.path_name) {
      const pathArray = val.path_name.split("/");
      pathArray.splice(1, 1);
      if (pathArray.length && pathArray[pathArray.length - 1] === "") {
        pathArray.pop();
      }
      setNotesTopic(pathArray);
    }
  }, []);

  return (
    <div>
      <Modal
        keepMounted
        open={open}
        onClose={(e) => {
          setOpen(e);
          setIsSaved(false);
        }}
        style={{ backdropFilter: "blur(7px)", background: "transparent" }}
        className="modal-container cursor-ptr"
        onClick={(e) => e.stopPropagation()}>
        <div className="popup-inner-container">
          <div className="popup-main-container">
            <div className="popup-header">
              <div className="popup-header-top-container d-flex-col">
                <div className="popup-header-top-container-1 d-flex-jb">
                  <div className="notes-content">
                    <ToolTipAndLink value={val?.type} />
                  </div>

                  <div className="popup-header-icons-container d-flex">
                    <div className="menu-icon">
                      <Image
                        src={ThreeDotMenuIcon}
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
                        <div
                          className="popup"
                          onClick={(e) => e.stopPropagation()}>
                          <PopupBody ref={popupRef}>
                            <div className="menu-1 cursor-ptr d-flex-col">
                              <div
                                className="delete-menus d-flex-al gap-8 cursor-ptr"
                                onClick={() => {
                                  setDeleteOpen(true);
                                  setAnchor(null);
                                }}>
                                <Image src={DeleteIcon} alt="delete" />
                                <p className="deletes">Delete</p>
                              </div>
                            </div>
                          </PopupBody>
                        </div>
                      </Popper>
                    </div>
                    <div className="close-icon">
                      <Image
                        src={theme === "dark" ? CrossIconDark : CrossIcon}
                        width={16}
                        height={16}
                        alt="Close"
                        onClose={(e) => {
                          setOpen(e);
                          setIsSaved(false);
                        }}
                        onClick={() => close(false)}
                        className="cursor-ptr"
                      />
                    </div>
                    <ConfirmDeletePopup
                      open={deleteOpen}
                      setOpen={setDeleteOpen}
                      val={val}
                      handleRefresh={handleRefresh}
                      savedNotes={true}
                    />
                  </div>
                </div>
                <p className="popup-header-date"> {val?.date}</p>
              </div>
            </div>
            <div className="topic-flow d-flex-al gap-8">
              {notesTopic.map((topic, ind) => {
                const topicPart = topic.split(" ")[0];
                return (
                  <Tooltip title={topic} key={ind}>
                    <div className="topic-div d-flex-al gap-8">
                      <span className="content">{topicPart}</span>
                      {ind === 0 || ind === notesTopic.length - 1 ? null : (
                        <Image
                          src={rigthActiveArrow}
                          alt="arrow"
                          height={20}
                          width={20}
                        />
                      )}
                    </div>
                  </Tooltip>
                );
              })}
            </div>

            <div className="saved-content">
              <Markdown
                valContent={val?.notes}
                goToLocation={goToLocation}
                isSaved={isSaved}
              />
            </div>
            <div className="popup-footer d-flex gap-8">
              <span
                className="popup-button d-flex-al gap-16 cursor-ptr"
                onClick={goToLocation}>
                <Image
                  src={externalLinkIcon}
                  alt="link"
                  height={16}
                  width={16}
                />
                Redirect to subtopic
              </span>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

const PopupBody = styled("div")``;

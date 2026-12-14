import dynamic from "next/dynamic";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gridIcon from "../../public/assests/svg/gridIcon.svg";
import gridSelectedIcon from "../../public/assests/svg/gridActiveIcon.svg";
import listIcon from "../../public/assests/svg/listActiveIcon.svg";
import unSelectedListIcon from "../../public/assests/svg/listViewIcon.svg";
import newNoteIcon from "../../public/assests/svg/newNoteIcon.svg";
import filterIcon from "../../public/assests/svg/filterIcon.svg";
import saveIcon from "../../public/assests/svg/savedIcon.svg";
import fullscreenIcon from "../../public/assests/svg/fullScreen.svg";
import CrossIcon from "../../public/assests/svg/crossIcon.svg";
import CrossIconDark from "../../public/assests/svgDark/crossIconDark.svg";
import "../styles/scss/components/optionsDrawer.scss";
import tickIcon from "../../public/assests/svg/tick.svg";

const Drawer = dynamic(() => import("@mui/material/Drawer"), { ssr: false });
const Accordion = dynamic(() => import("@mui/material/Accordion"), {
  ssr: false,
});
const AccordionDetails = dynamic(
  () => import("@mui/material/AccordionDetails"),
  { ssr: false }
);
const AccordionSummary = dynamic(
  () => import("@mui/material/AccordionSummary"),
  { ssr: false }
);
const Box = dynamic(() => import("@mui/material/Box"), { ssr: false });
const Radio = dynamic(() => import("@mui/material/Radio"), { ssr: false });
const RadioGroup = dynamic(() => import("@mui/material/RadioGroup"), {
  ssr: false,
});
const FormControlLabel = dynamic(
  () => import("@mui/material/FormControlLabel"),
  { ssr: false }
);
const FormControl = dynamic(() => import("@mui/material/FormControl"), {
  ssr: false,
});
const FormLabel = dynamic(() => import("@mui/material/FormLabel"), {
  ssr: false,
});
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
const NotesPopUp = dynamic(() => import("./notesPopUp"), { ssr: false });
import { usePathname } from "next/navigation";
import { useTheme } from "./themeContent";

const OptionsDrawer = ({
  setIsGrid,
  isGrid,
  isCollapse,
  layerscount,
  handle,
  lessonNotedId,
  setisComponentIconClicked,
  openOptions,
  setOpenOptions,
  navbarData,
  saveNotes,
  pageType,
  savedNotesStatus,
}) => {
  const currentElem = useRef();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState("");
  const { theme, toggleTheme } = useTheme();

  const handleChange = (event) => {
    setSelectedValue(event.target.value);
  };
  const handleOpen = () => {
    console.log(open);
    setOpen((prev) => !prev);
  };

  const handleClose = () => setOpenOptions((prev) => !prev);

  const handleApply = (e) => {
    e.preventDefault();
    if (selectedValue === "grid") {
      setIsGrid(true);
      handleClose();
    } else {
      setIsGrid(false);
      handleClose();
    }
  };

  const handleRadioBtnChange = (e) => {
    const value = e.target.value;
    if (value === "grid") {
      setSelectedValue(value);
    } else {
      setSelectedValue("list");
    }
  };

  const handleSetSelectedState = () => {
    if (isGrid) {
      setSelectedValue("grid");
    } else {
      setSelectedValue("list");
    }
  };

  useEffect(() => {
    handleSetSelectedState();
  }, []);

  const handleCloseDrawer = () => {
    handleSetSelectedState();
    setOpenOptions(false);
  };

  const controlProps = (item) => ({
    onChange: handleChange,
    checked: selectedValue === item,
    value: item,
    name: "color-radio-button-demo",
    inputProps: { "aria-label": item },
  });
  const pathnames = path.split("/").filter((item) => item != "");
  return (
    <div className="options-drawer-container">
      <Drawer anchor={"bottom"} open={openOptions} onClose={handleCloseDrawer}>
        <div className="options-drawer-second-header" ref={currentElem}>
          <div className="options-drawer-header d-flex-jb">
            <span>Options</span>
            <Image
              src={theme === "dark" ? CrossIconDark : CrossIcon}
              alt="alt"
              width={16}
              height={16}
              className="options-container-cross-icon cursor-ptr"
              onClick={handleCloseDrawer}
            />
          </div>
          <div className="options-drawer-second-header-right-container d-flex-col gap-16">
            <>
              {open && (
                <NotesPopUp open={open} setOpen={handleOpen} newNote={true} />
              )}
              {/* {!isCollapse && ( */}
              <div
                className="options-drawer-second-header-button-container cursor-ptr"
                onClick={handleOpen}>
                <Image src={newNoteIcon} width={16} height={16} alt="" />
                <span className="options-drawer-second-header-btn-text">
                  New note
                </span>
              </div>
              {/* )} */}
            </>
            {pageType === "topic" ? (
              <>
                <div className="options-drawer-grid-list-view-container w-100">
                  {/* <div
                        className={
                          isGrid
                            ? "options-drawer-grid-icon-clicked"
                            : "options-drawer-grid"
                        }
                        onClick={() => setIsGrid(true)}
                      >
                        <Image src={gridIcon} width={16} height={16} alt="" />
                      </div>
                      <div
                        className={
                          isGrid == false
                            ? "options-drawer-list-icon-clicked"
                            : "options-drawer-list-icon"
                        }
                        onClick={() => setIsGrid(false)}
                      >
                      </div> */}
                  <FormControl className="options-drawer-radio-group-form-control">
                    <FormLabel id="demo-controlled-radio-buttons-group">
                      View
                    </FormLabel>
                    <RadioGroup
                      aria-labelledby="demo-controlled-radio-buttons-group"
                      name="controlled-radio-buttons-group"
                      value={selectedValue}
                      onChange={handleRadioBtnChange}>
                      <FormControlLabel
                        value="list"
                        control={<Radio className="radio-color " />}
                        label={
                          <Box className="d-flex gap-8 ">
                            <Image
                              src={
                                selectedValue === "grid"
                                  ? unSelectedListIcon
                                  : listIcon
                              }
                              width={16}
                              height={16}
                              alt=""
                            />
                            <span className="radio-name">List</span>
                          </Box>
                        }
                      />
                      <FormControlLabel
                        value="grid"
                        control={<Radio className="radio-color " />}
                        label={
                          <Box className="d-flex gap-8">
                            <Image
                              src={
                                selectedValue === "grid"
                                  ? gridSelectedIcon
                                  : gridIcon
                              }
                              width={16}
                              height={16}
                              alt=""
                            />
                            <span className="radio-name">Grid</span>
                          </Box>
                        }
                      />
                    </RadioGroup>
                  </FormControl>
                </div>
                <div className="apply-btn-div">
                  <button className="apply-btn" onClick={handleApply}>
                    Apply
                  </button>
                </div>

                {/* <div className="options-drawer-second-header-button-container cursor-ptr">
                  <Image src={filterIcon} width={16} height={16} alt="" />
                  <span className="options-drawer-second-header-btn-text">
                    Show all
                  </span>
                </div> */}
              </>
            ) : pageType === "content" ? (
              <>
                <Accordion>
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1-content"
                    id="panel1-header"
                    className="options-drawer-second-header-button-container options-drawer-second-header-button-container-accordian cursor-ptr">
                    <Image src={saveIcon} width={16} height={16} alt="" />
                    <span>Save</span>
                  </AccordionSummary>
                  <AccordionDetails>
                    <div className="options-drawer-saved-options-container d-flex-col">
                      <span
                        // className="cursor-ptr"
                        className={`cursor-ptr d-flex-al ${
                          savedNotesStatus?.RevisedLater && "disabled"
                        }`}
                        onClick={(e) => saveNotes(e.target.innerText)}>
                        Revised Later
                        {savedNotesStatus?.RevisedLater && (
                          <Image
                            src={tickIcon}
                            alt="alt"
                            width={16}
                            height={16}
                          />
                        )}
                      </span>
                      <span
                        // className="cursor-ptr"
                        className={`cursor-ptr d-flex-al ${
                          savedNotesStatus?.Important && "disabled"
                        }`}
                        onClick={(e) => saveNotes(e.target.innerText)}>
                        Important
                        {savedNotesStatus?.Important && (
                          <Image
                            src={tickIcon}
                            alt="alt"
                            width={16}
                            height={16}
                          />
                        )}
                      </span>
                      <span
                        // className="cursor-ptr"
                        className={`cursor-ptr ${
                          savedNotesStatus?.Reference && "disabled"
                        } d-flex-al`}
                        onClick={(e) => saveNotes(e.target.innerText)}>
                        Reference
                        {savedNotesStatus?.Reference && (
                          <Image
                            src={tickIcon}
                            alt="alt"
                            width={16}
                            height={16}
                          />
                        )}
                      </span>
                    </div>
                  </AccordionDetails>
                </Accordion>
                {handle && !handle.active && (
                  <div
                    className="options-drawer-second-header-button-container fullscreen-btn cursor-ptr"
                    onClick={handle && handle.enter}>
                    <Image src={fullscreenIcon} width={16} height={16} alt="" />
                    <span className="options-drawer-second-header-btn-text fullscreen-btn">
                      Full Screen
                    </span>
                  </div>
                )}
                {handle && handle.active && (
                  <div
                    className="options-drawer-second-header-button-container cursor-ptr"
                    onClick={handle && handle.exit}>
                    <Image src={fullscreenIcon} width={16} height={16} alt="" />
                    <span className="options-drawer-second-header-btn-text">
                      Close
                    </span>
                  </div>
                )}
              </>
            ) : null}

            {/* <Image
              src={ComponentSelectionIcon}
              alt="alt"
              width={16}
              height={16}
              onClick={() => setisComponentIconClicked((prev) => !prev)}
              className="component-selection-icon"
            /> */}
          </div>
        </div>
      </Drawer>
    </div>
  );
};

export default OptionsDrawer;

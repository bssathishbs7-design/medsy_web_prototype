"use client";

import React, { useEffect, useState } from "react";

import "../styles/scss/components/componentSelection.scss";
import Image from "next/image";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import tickIcon from "../../public/assests/svg/tick.svg";
import blankIcon from "../../public/assests/svg/blankIcon.svg";
import { usePathname } from "next/navigation";
import studyModeIcon from "../../public/assests/svg/studyMode.svg";
import studyModeIconSelect from "../../public/assests/svg/studyModeSelected.svg";

import Switch from "@mui/material/Switch";
import { styled } from "@mui/material/styles";
import McqQuestionList from "./mcqQuestionList";
import Cookies from "js-cookie";
import { Icons } from "../helper/common/allIconsData";
import TestSeriesList from "../components/testSeriesList";
import ToolTipAndLink from "../components/toolTipAndLink";

import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Stack,
} from "@mui/material";
import LoginIndicationPopUp from "./loginIndicationPopUp";
import ExamOverviewPopup from "./examOverviewPopup";
import getExamOverviewData from "../helper/apicalls/examOverview";
import { currentTypeBasedImages } from "../commonFunction/commonFunction";
import {
  activeRecallCompletion,
  adaptiveLearningCompletion,
} from "../helper/apicalls/common/ctcCompletion";
import SubscriptionPopup from "./subscriptionPopup";
import {
  getompletedDraggerApi,
  getompletedPuzzleApi,
} from "../helper/apicalls/components/crossWordPuzzle";

const ComponentSelection = ({
  setchatId,
  currentlayer,
  comselectval,
  isCollapse,
  setIsCollapse,
  filteredselectionData,
  setshortNotesValue,
  setcomselectval,
  shortNotesValue,
  filteredfilteredselectionData,
  settestSeriesClicked,
  setconversationalId,
  setComButClicked,
  comButClicked,
  setmcqId,
  setfillupsId,
  setsingleMcqId,
  setgetImagesId,
  setgetVideosId,
  studymode,
  setstudymode,
  layerscount,
  isComponentIconClicked,
  setisComponentIconClicked,
  setsuggestionId,
  setlongQuestionId,
  setpulseId,
  setshortnotesId,
  setlessonNotesComId,
  componentcompletedNames,
  onTimeMcqsData,
  setonTimeMcqsData,
  setonTimeMcqsClicked,
  setonTimeMcqsExpand,
  onTimeMcqsExpand,
  setcolor,
  isMcqRetake,
  setisMcqRetake,
  color,
  isOnTimeValidationCompleted,
  onTimeMcqCompletionData,
  mcqSelectedOptions,
  setmcqSelectedOptions,
  validateMcq,
  testSeriesData,
  settestSeriesExpand,
  testSeriesExpand,
  settestSeriesListColor,
  testSeriesListColor,
  testSeriesCompletionData,
  componentCompletionStatus,
  isTestCardClicked,
  setResult,
  setexamMcqPercentage,
  componentPageType,
  setcomponentPageType,
  result,
  setShowAnswer,
  showAnswer,
  isExamMcqCompleted,
  pageId,
  currentPageType,
  setisShowAnswersClicked,
  isShowAnswersClicked,
  fullScreenRef,
  componentsPermissionData,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
    useState(false);
  // const [pageId, setPageId] = useState(null);
  const [activeAdaptiveCompleteDetails, setActiveAdaptiveCompleteDetails] =
    useState({
      activeRecall: false,
      adaptiveLearning: false,
      crossWord: false,
      crossDragger: false,
    });
  const token = Cookies.get("token");
  const id = Cookies.get("course");
  const path = usePathname();
  const pathnames = path.split("/").filter((val) => val != "");
  const key = pathnames[pathnames.length - 1];
  const icons = Icons();

  const [mcqCount, setMcqCount] = useState();
  const [qaCount, setQaCount] = useState();
  const [isShowExamOverviewPopup, setIsShowExamOverviewPopup] = useState(false);
  const [examOverviewData, setExamOverviewData] = useState([]);
  const [subscriptionOpen, setsubscriptionOpen] = useState(false);

  const isHaveExamPermission = componentsPermissionData?.some(
    (val) => val?.name == "Exam"
  );

  const isHaveMcqPermission = componentsPermissionData?.some(
    (val) => val?.name == "Mcq"
  );

  const AntSwitch = styled(Switch)(({ theme }) => ({
    width: 28,
    height: 16,
    padding: 0,
    display: "flex",
    "&:active": {
      "& .MuiSwitch-thumb": {
        width: 15,
      },
      "& .MuiSwitch-switchBase.Mui-checked": {
        transform: "translateX(9px)",
      },
    },
    "& .MuiSwitch-switchBase": {
      padding: 2,
      "&.Mui-checked": {
        transform: "translateX(12px)",
        color: "#fff",
        "& + .MuiSwitch-track": {
          opacity: 1,
          backgroundColor: "#00A575",
        },
      },
    },
    "& .MuiSwitch-thumb": {
      boxShadow: "0 2px 4px 0 rgb(0 35 11 / 20%)",
      width: 12,
      height: 12,
      borderRadius: 6,
      transition: theme.transitions.create(["width"], {
        duration: 200,
      }),
    },
    "& .MuiSwitch-track": {
      backgroundColor: "#BFBFBF",
    },
    "& .Mui-checked + .MuiSwitch-track": {
      backgroundColor: "#00A575",
    },
  }));

  useEffect(() => {
    if (isCollapse) {
      setExpanded(null);
    }
  }, [isCollapse]);

  const splitQuestions = (data) => {
    let mcq = 0;
    let qa = 0;

    data.forEach((q) => {
      if (q.question_type === "mcq") {
        mcq++;
      } else {
        qa++;
      }
    });

    setMcqCount(mcq);
    setQaCount(qa);
  };

  useEffect(() => {
    if (onTimeMcqsData.length > 0) {
      splitQuestions(onTimeMcqsData);
    }
  }, [onTimeMcqsData]);

  useEffect(() => {
    localStorage.setItem("isCollapse", false);
  }, [isCollapse]);

  // useEffect(() => {
  //   const page = Cookies.get("page");
  //   if (page) {
  //     const index = Number(page);
  //     setComButClicked(index);
  //   }
  // }, []);

  const examOverviewFunc = async (currentPageId) => {
    try {
      const res = await getExamOverviewData(
        token,
        id,
        currentlayer,
        key,
        currentPageId
      );
      let data = await res.json();
      setExamOverviewData(data || []);
    } catch (error) {
      return error;
    }
  };

  const handleChange = (panel, name, index) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
    setComButClicked(isExpanded && index);
    setcomselectval(isExpanded && name);
    setonTimeMcqsExpand(name);
  };

  useEffect(() => {
    if (isComponentIconClicked) {
      setIsCollapse(false);
    }
  }, [isComponentIconClicked]);

  // const getShortNotesIndex = (data, page, pageId) => {
  //   if (data.length > 0) {
  //     const selectedPage = data[page];

  //     if (selectedPage?.child_pages === 0) return 0;

  //     const childIndex = selectedPage.child_pages.findIndex(
  //       (child) => child.id === pageId
  //     );
  //     return childIndex !== -1 ? childIndex : 0;
  //   } else {
  //     return 0;
  //   }
  // };

  useEffect(() => {
    setResult([]);
    setonTimeMcqsClicked(0);
    setcolor(0);
    setShowAnswer(false);
    settestSeriesListColor(0);
    settestSeriesClicked(0);
  }, [comButClicked]);

  // useEffect(() => {
  //   const savedPageId = Cookies.get("pageId");
  //   const pageIndex = Cookies.get("page");

  //   if (savedPageId && pageIndex && Array.isArray(filteredselectionData)) {
  //     const pageNum = Number(pageIndex);
  //     const pageIdNum = savedPageId;

  //     setshortNotesValue(
  //       getShortNotesIndex(filteredselectionData, pageNum, pageIdNum)
  //     );
  //   } else {
  //     setshortNotesValue(0);
  //   }
  // }, [filteredselectionData, comButClicked]);

  function hasActiveRecall(data) {
    return data.some((item) => item.types === "active_recall");
  }
  function hasAdaptiveLearning(data) {
    return data.some((item) => item.types === "adaptive_learning");
  }

  function hasCrossWordPuzzle(data) {
    return data.some((item) => item.types === "crossword_puzzle");
  }

  function hasCrossDraggerPuzzle(data) {
    return data.some((item) => item.types === "crossword_dragger");
  }

  // useEffect(() => {
  //   const savedPageId = Cookies.get("pageId");
  //   const pageIndex = Cookies.get("page");
  //   console.log("filteredselectionData", filteredselectionData);
  //   if (savedPageId && pageIndex && Array.isArray(filteredselectionData)) {
  //     const pageNum = Number(pageIndex);
  //     const pageIdNum = savedPageId;

  //     const indexValue = getShortNotesIndex(
  //       filteredselectionData,
  //       pageNum,
  //       pageIdNum
  //     );
  //     setshortNotesValue(indexValue);

  //     setTimeout(() => {
  //       Cookies.remove("pageId");
  //       Cookies.remove("page");
  //     }, 1000);
  //   } else {
  //     setshortNotesValue(0);
  //   }
  // }, [filteredselectionData, comButClicked]);

  useEffect(() => {
    const savedPageId = Cookies.get("pageId");

    if (
      !savedPageId ||
      !Array.isArray(filteredselectionData) ||
      filteredselectionData.length === 0
    ) {
      setshortNotesValue(0);
      return;
    }

    let foundParentIndex = 0;
    let foundChildIndex = 0;
    let matchedData = null;

    filteredselectionData.some((parent, pIndex) => {
      if (parent.id === savedPageId) {
        foundParentIndex = pIndex;
        foundChildIndex = 0;
        matchedData = parent;
        return true;
      }

      if (Array.isArray(parent.child_pages)) {
        const cIndex = parent.child_pages.findIndex(
          (child) => child.id === savedPageId
        );
        if (cIndex !== -1) {
          foundParentIndex = pIndex;
          foundChildIndex = cIndex;
          matchedData = parent.child_pages[cIndex];
          return true;
        }
      }

      return false;
    });

    setComButClicked(foundParentIndex);
    setshortNotesValue(foundChildIndex);

    if (matchedData) {
      setcomselectval(matchedData.name || "");
      setonTimeMcqsExpand(matchedData.name || null);
    } else {
      setcomselectval(filteredselectionData[0]?.name || "");
      setonTimeMcqsExpand(null);
    }

    setTimeout(() => {
      Cookies.remove("pageId");
    }, 1000);
  }, [filteredselectionData]);

  useEffect(() => {
    settestSeriesListColor(0);
    settestSeriesClicked(0);
  }, [shortNotesValue]);

  useEffect(() => {
    if (currentPageType === "exam") {
      const completion = componentCompletionStatus?.find(
        (status) => status?.page === pageId
      );
      if (!completion?.completed) {
        setIsShowExamOverviewPopup(true);
        examOverviewFunc(pageId);
      }
    }
  }, [comButClicked]);

  function getActiveRecallMCQId(data) {
    const activeRecallParent = data.find(
      (item) => item.types === "active_recall"
    );

    if (!activeRecallParent || !Array.isArray(activeRecallParent.child_pages)) {
      return null;
    }

    const mcqChild = activeRecallParent.child_pages.find(
      (child) => child.types === "active_recall_mcq"
    );

    return mcqChild ? mcqChild.id : null;
  }

  function getAdaptiveLearningMCQId(data) {
    const activeRecallParent = data.find(
      (item) => item.types === "adaptive_learning"
    );

    if (!activeRecallParent || !Array.isArray(activeRecallParent.child_pages)) {
      return null;
    }

    const mcqChild = activeRecallParent.child_pages.find(
      (child) => child.types === "adaptive_learning_mcq"
    );

    return mcqChild ? mcqChild.id : null;
  }

  const getActiveRecallCompletionData = async () => {
    try {
      const res = await activeRecallCompletion(
        token,
        getActiveRecallMCQId(filteredselectionData),
        currentlayer,
        key
      );
      setActiveAdaptiveCompleteDetails((prev) => ({
        ...prev,
        activeRecall: res.completed,
      }));
    } catch (error) {
      console.log(error);
    }
  };

  const getPuzzleCompletionData = async () => {
    try {
      const puzzlePageId = filteredselectionData?.find(
        (data) => data.types === "crossword_puzzle"
      )?.id;

      const res = await getompletedPuzzleApi(
        token,
        key,
        currentlayer,
        puzzlePageId
      );
      console.log("res.completed", res.completed);
      setActiveAdaptiveCompleteDetails((prev) => ({
        ...prev,
        crossWord: res.completed,
      }));
    } catch (error) {
      console.log(error);
    }
  };

  const getDraggerCompletionData = async () => {
    try {
      const puzzlePageId = filteredselectionData?.find(
        (data) => data.types === "crossword_dragger"
      )?.id;

      const res = await getompletedDraggerApi(
        token,
        key,
        currentlayer,
        puzzlePageId
      );
      console.log("res.completed", res.completed);
      setActiveAdaptiveCompleteDetails((prev) => ({
        ...prev,
        crossDragger: res.completed,
      }));
    } catch (error) {
      console.log(error);
    }
  };

  const getAdaptiveLearningCompletionData = async () => {
    try {
      const res = await adaptiveLearningCompletion(
        token,
        getAdaptiveLearningMCQId(filteredselectionData),
        currentlayer,
        key
      );
      setActiveAdaptiveCompleteDetails((prev) => ({
        ...prev,
        adaptiveLearning: res.completed,
      }));
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (token && hasActiveRecall(filteredselectionData)) {
      getActiveRecallCompletionData();
    }
    if (token && hasAdaptiveLearning(filteredselectionData)) {
      getAdaptiveLearningCompletionData();
    }

    if (token && hasCrossWordPuzzle(filteredselectionData)) {
      getPuzzleCompletionData();
    }

    if (token && hasCrossDraggerPuzzle(filteredselectionData)) {
      getDraggerCompletionData();
    }
  }, [currentPageType, filteredselectionData, componentCompletionStatus]);

  useEffect(() => {
    if (filteredselectionData.length > 0) {
      setchatId && setchatId(filteredselectionData[comButClicked]?.id);
    }
  }, [filteredselectionData]);

  const attendedMcqs = onTimeMcqsData
    ? onTimeMcqsData.map((_, idx) => !!mcqSelectedOptions?.[idx])
    : [];

  return (
    filteredselectionData?.length > 0 && (
      <div
        className={`${
          isComponentIconClicked
            ? `component-selection-mobile-view
`
            : `component-selection-desktop-view 
`
        }`}
        key={comselectval}
      >
        {filteredselectionData != undefined ? (
          <div
            className={`component-selection-main-container d-flex-col gap-8
 `}
          >
            {filteredselectionData?.length > 0 && (
              <div
                className={
                  isCollapse
                    ? "component-selection-body-container d-flex-col gap-8 "
                    : "component-selection-body-container d-flex-col gap-8"
                }
              >
                {/* Temporarily hidden: restore this block to re-enable the Study Mode toggle. */}
                {/* {filteredselectionData[comButClicked]?.types == "content" ? (
                  <div
                    className="study-mode-button d-flex gap-8"
                    id="study-mode-btn"
                  >
                    <span className="study-mode-button-text">Study Mode</span>

                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ alignItems: "center" }}
                      className="studymode-switch"
                    >
                      <AntSwitch
                        checked={studymode}
                        inputProps={{ "aria-label": "ant design" }}
                        onChange={() => setstudymode((prev) => !prev)}
                      />
                    </Stack>
                    {isCollapse && (
                      <div
                        className={`study-mode-icon d-flex-al d-flex-js ${
                          studymode ? "study-mode-on" : null
                        }`}
                      >
                        <Image
                          src={studymode ? studyModeIconSelect : studyModeIcon}
                          width={16}
                          height={16}
                          alt=""
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  ""
                )} */}

                <div className={`page-list d-flex-col gap-8 `}>
                  {filteredselectionData?.length > 0 &&
                    filteredselectionData?.map((val, ind) => {
                      return val?.child_pages?.length > 0 ? (
                        <Accordion
                          key={ind}
                          className={`${
                            comButClicked === ind &&
                            `cursor-ptr component-selection-accordian`
                          }`}
                          // onChange={() => {
                          //     setComButClicked(ind),
                          //     setcomselectval(val?.name);
                          // }}
                          onChange={handleChange(ind, val?.name, ind)}
                          id={`short-notes`}
                          expanded={comButClicked === ind}
                        >
                          <AccordionSummary
                            expandIcon={
                              <ExpandMoreIcon
                                className="short-notes-expand-icon "
                                sx={{
                                  color:
                                    comButClicked === ind
                                      ? "var(--greenText)"
                                      : "var(--commonBlackTextColor)",
                                }}
                              />
                            }
                            aria-controls="panel1-content"
                            id="panel1-header"
                            className={`${
                              comButClicked === ind && "selected-component"
                            }`}
                          >
                            <div className="d-flex-jb w-100 short-notes-text">
                              <span className="d-flex-al gap-8 single-topic-wrapper">
                                <Image
                                  src={
                                    // comButClicked === ind
                                    //   ? ContentIconActive
                                    //   : icons[0]?.contentIcon
                                    currentTypeBasedImages(
                                      val.types,
                                      comButClicked,
                                      ind,
                                      currentlayer
                                    )
                                  }
                                  alt=""
                                  width={21}
                                  height={21}
                                />{" "}
                                <span className={"data topic-name"}>
                                  {" "}
                                  <ToolTipAndLink
                                    value={val?.name}
                                    isWidthBasedOverflow={true}
                                  />
                                </span>
                              </span>
                              {val?.types !== "related_videos" &&
                                !val?.ignore && (
                                  <span className="data">
                                    {(() => {
                                      const completion =
                                        componentCompletionStatus?.find(
                                          (status) => status?.page === val?.id
                                        );

                                      if (
                                        (completion && completion.completed) ||
                                        (hasActiveRecall(
                                          filteredselectionData
                                        ) &&
                                          activeAdaptiveCompleteDetails.activeRecall) ||
                                        (hasAdaptiveLearning(
                                          filteredselectionData
                                        ) &&
                                          activeAdaptiveCompleteDetails.adaptiveLearning)
                                      ) {
                                        return <span>Completed</span>;
                                      } else {
                                        return <span>Incomplete</span>;
                                      }
                                    })()}
                                  </span>
                                )}
                            </div>
                          </AccordionSummary>
                          {val?.child_pages?.map((value, index) => (
                            <AccordionDetails
                              key={index}
                              onClick={() => {
                                setshortNotesValue(index);
                                setonTimeMcqsExpand(value?.name);
                                setcomponentPageType(value?.types);
                              }}
                              className={`${
                                isCollapse && "short-notes-accordian"
                              } `}
                            >
                              <div className="component-selection-accordian-details">
                                {val?.types == "test_series" &&
                                componentCompletionStatus?.length > 0 &&
                                isShowAnswersClicked &&
                                (() => {
                                  const completion =
                                    componentCompletionStatus.find(
                                      (status) => status?.page === val?.id
                                    );
                                  return (
                                    ind === comButClicked &&
                                    showAnswer &&
                                    isTestCardClicked
                                  );
                                })() ? (
                                  <TestSeriesList
                                    ind={index}
                                    testSeriesData={testSeriesData}
                                    testSeriesExpand={testSeriesExpand}
                                    name={value?.name}
                                    onTimeMcqsExpand={onTimeMcqsExpand}
                                    shortNotesValue={shortNotesValue}
                                    onClick={() => {
                                      if (shortNotesValue !== index) {
                                        setcomselectval(value?.name);
                                        setonTimeMcqsExpand(value?.name);
                                        setcomponentPageType(value?.types);
                                      }
                                    }}
                                    color={testSeriesListColor}
                                    setcolor={settestSeriesListColor}
                                    settestSeriesClicked={settestSeriesClicked}
                                    isCollapse={isCollapse}
                                    isOnTimeValidationCompleted={
                                      isOnTimeValidationCompleted
                                    }
                                    comButClicked={shortNotesValue}
                                    setisComponentIconClicked={
                                      setisComponentIconClicked
                                    }
                                    result={result}
                                    isShowAnswersClicked={isShowAnswersClicked}
                                    currentlayer={currentlayer}
                                  />
                                ) : (value?.types === "mcq" ||
                                    value?.types === "exam" ||
                                    value?.types === "adaptive_learning_mcq" ||
                                    value?.types === "active_recall_mcq") &&
                                  (() => {
                                    const completion =
                                      componentCompletionStatus?.find(
                                        (status) => status?.page === val?.id
                                      );
                                    return isMcqRetake
                                      ? ind === comButClicked
                                      : componentCompletionStatus?.length > 0 &&
                                          ind === comButClicked &&
                                          (!completion?.completed ||
                                            showAnswer);
                                  })() &&
                                  shortNotesValue == index &&
                                  !isExamMcqCompleted &&
                                  onTimeMcqsData &&
                                  onTimeMcqsData.length > 0 ? (
                                  <div>
                                    <McqQuestionList
                                      ind={index}
                                      onTimeMcqsData={onTimeMcqsData}
                                      setonTimeMcqsClicked={
                                        setonTimeMcqsClicked
                                      }
                                      onClick={() => {
                                        if (comButClicked !== index) {
                                          setComButClicked(ind);
                                          setcomselectval(value?.name);
                                          if (value?.name === "MCQ") {
                                            setisMcqRetake(false);
                                          }
                                          if (value?.types === "exam") {
                                            setonTimeMcqsExpand(value?.types);
                                          } else {
                                            setonTimeMcqsExpand(value?.name);
                                          }
                                          if (comButClicked !== ind) {
                                            setonTimeMcqsClicked(0);
                                            setcolor(0);
                                            setResult([]);
                                            setexamMcqPercentage(0);
                                          }
                                          setcomponentPageType(value?.types);
                                        }
                                      }}
                                      comselectval={comselectval}
                                      onTimeMcqsExpand={onTimeMcqsExpand}
                                      setcolor={setcolor}
                                      color={color}
                                      isCollapse={isCollapse}
                                      isOnTimeValidationCompleted={
                                        isOnTimeValidationCompleted
                                      }
                                      comButClicked={shortNotesValue}
                                      componentCompletionStatus={
                                        componentCompletionStatus
                                      }
                                      val={
                                        val?.child_pages?.length > 0
                                          ? val.child_pages[shortNotesValue]
                                          : val
                                      }
                                      setisComponentIconClicked={
                                        setisComponentIconClicked
                                      }
                                      componentPageType={componentPageType}
                                      attendedMcqs={attendedMcqs}
                                      result={result}
                                    />
                                  </div>
                                ) : shortNotesValue == index ? (
                                  <>
                                    <Image
                                      src={currentTypeBasedImages(
                                        value.types,
                                        shortNotesValue,
                                        index,
                                        currentlayer
                                      )}
                                      width={16}
                                      height={16}
                                      alt=""
                                    />
                                    <span
                                      className={
                                        "component-selected-text cursor-ptr"
                                      }
                                    >
                                      {value && value?.name}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Image
                                      src={currentTypeBasedImages(
                                        value?.types,
                                        shortNotesValue,
                                        index,
                                        currentlayer
                                      )}
                                      width={16}
                                      height={16}
                                      alt=""
                                    />
                                    <span className="cursor-ptr">
                                      {value && value?.name}
                                    </span>
                                  </>
                                )}
                              </div>
                            </AccordionDetails>
                          ))}
                        </Accordion>
                      ) : (
                        <div
                          key={ind}
                          // className={`${isCollapse ? "single-page-list" : ""}`}
                          id={`${val?.name
                            ?.replaceAll(" ", "-")
                            .toLowerCase()}`}
                        >
                          {val?.types == "test_series" &&
                          componentCompletionStatus?.length > 0 &&
                          isShowAnswersClicked &&
                          (() => {
                            const completion = componentCompletionStatus.find(
                              (status) => status?.page === val?.id
                            );
                            return (
                              ind === comButClicked &&
                              (!completion?.completed || showAnswer) &&
                              isTestCardClicked
                            );
                          })() ? (
                            <div>
                              <TestSeriesList
                                ind={ind}
                                testSeriesData={testSeriesData}
                                testSeriesExpand={testSeriesExpand}
                                name={val?.name}
                                onTimeMcqsExpand={onTimeMcqsExpand}
                                onClick={() => {
                                  if (comButClicked !== ind) {
                                    setComButClicked(ind);
                                    setcomselectval(val?.name);
                                    setonTimeMcqsExpand(val?.name);
                                    setcomponentPageType(val?.types);
                                  }
                                }}
                                color={testSeriesListColor}
                                setcolor={settestSeriesListColor}
                                settestSeriesClicked={settestSeriesClicked}
                                isCollapse={isCollapse}
                                isOnTimeValidationCompleted={
                                  isOnTimeValidationCompleted
                                }
                                comButClicked={comButClicked}
                                setisComponentIconClicked={
                                  setisComponentIconClicked
                                }
                                result={result}
                                isShowAnswersClicked={isShowAnswersClicked}
                                currentlayer={currentlayer}
                              />
                            </div>
                          ) : (val?.types === "mcq" ||
                              val?.types === "exam" ||
                              val?.types === "adaptive_learning_mcq") &&
                            (() => {
                              const completion =
                                componentCompletionStatus?.find(
                                  (status) => status?.page === val?.id
                                );
                              return isMcqRetake
                                ? ind === comButClicked
                                : componentCompletionStatus?.length > 0 &&
                                    ind === comButClicked &&
                                    (!completion?.completed || showAnswer);
                            })() &&
                            onTimeMcqsData &&
                            onTimeMcqsData.length > 0 ? (
                            <div>
                              <McqQuestionList
                                ind={ind}
                                onTimeMcqsData={onTimeMcqsData}
                                setonTimeMcqsClicked={setonTimeMcqsClicked}
                                onClick={() => {
                                  if (comButClicked !== ind) {
                                    setComButClicked(ind);
                                    setcomselectval(val?.name);
                                    if (val?.name === "MCQ") {
                                      setisMcqRetake(false);
                                    }
                                    if (val?.types === "exam") {
                                      setonTimeMcqsExpand(val?.types);
                                    } else {
                                      setonTimeMcqsExpand(val?.name);
                                    }
                                    if (comButClicked !== ind) {
                                      setonTimeMcqsClicked(0);
                                      setcolor(0);
                                      setResult([]);
                                      setexamMcqPercentage(0);
                                    }
                                    setcomponentPageType(val?.types);
                                  }
                                }}
                                comselectval={comselectval}
                                onTimeMcqsExpand={onTimeMcqsExpand}
                                setcolor={setcolor}
                                color={color}
                                isCollapse={isCollapse}
                                isOnTimeValidationCompleted={
                                  isOnTimeValidationCompleted
                                }
                                comButClicked={comButClicked}
                                componentCompletionStatus={
                                  componentCompletionStatus
                                }
                                val={
                                  val?.child_pages?.length > 0
                                    ? val.child_pages[shortNotesValue]
                                    : val
                                }
                                setisComponentIconClicked={
                                  setisComponentIconClicked
                                }
                                componentPageType={componentPageType}
                                attendedMcqs={attendedMcqs}
                                result={result}
                              />
                            </div>
                          ) : (
                            <button
                              className={`component-selection-button cursor-ptr ${
                                comButClicked === ind && "selected-component"
                              } 
                                ${
                                  val?.name.includes("Conversational") &&
                                  "conversational-lessonNotes"
                                } `}
                              key={ind}
                              onClick={async () => {
                                if (
                                  !token &&
                                  (val?.types === "mcq" ||
                                    val?.types === "adaptive_learning_mcq" ||
                                    val?.types === "exam")
                                ) {
                                  setOpenLoginIndicationPopup(true);
                                  return;
                                }
                                if (
                                  !isHaveMcqPermission &&
                                  val.types === "mcq"
                                ) {
                                  setsubscriptionOpen(true);
                                  return;
                                }

                                if (
                                  !isHaveExamPermission &&
                                  val?.types === "exam"
                                ) {
                                  setsubscriptionOpen(true);
                                  return;
                                }
                                if (val?.types === "topic") {
                                  setonTimeMcqsData([]);
                                }
                                setComButClicked(ind);
                                setcomselectval(val?.name);
                                setonTimeMcqsExpand(val?.name);
                                if (val?.types === "mcq") {
                                  setmcqSelectedOptions([]);
                                  setisMcqRetake(false);
                                }
                                setisComponentIconClicked(false);
                                setcomponentPageType(val?.types || false);

                                if (val.types === "exam") {
                                  const completion =
                                    componentCompletionStatus?.find(
                                      (status) => status?.page === val?.id
                                    );
                                  if (!completion.completed) {
                                    setIsShowExamOverviewPopup(true);
                                    await examOverviewFunc(val.id);
                                  }
                                }
                              }}
                            >
                              <div className="normal-text w-100">
                                <div className="d-flex-jb">
                                  <span className="d-flex-al gap-8 single-topic-wrapper">
                                    <Image
                                      src={
                                        // comButClicked === ind
                                        //   ? ContentIconActive
                                        //   : icons[0]?.contentIcon
                                        currentTypeBasedImages(
                                          val.types,
                                          comButClicked,
                                          ind,
                                          currentlayer
                                        )
                                      }
                                      alt=""
                                      width={21}
                                      height={21}
                                    />

                                    <span className={"data topic-name"}>
                                      {" "}
                                      <ToolTipAndLink
                                        value={val?.name}
                                        isWidthBasedOverflow={true}
                                        zIndex={999}
                                      />
                                    </span>
                                  </span>
                                  {val?.types !== "topic" &&
                                    val?.types !== "related_videos" &&
                                    !val?.ignore && (
                                      <span className={"data"}>
                                        {(() => {
                                          const completion =
                                            componentCompletionStatus?.find(
                                              (status) =>
                                                status?.page === val?.id
                                            );
                                          // if (
                                          //   completion &&
                                          //   completion.completed
                                          // ) {
                                          //   return <span>Completed</span>;
                                          // } else {
                                          //   return <span>Incomplete</span>;
                                          // }
                                          if (
                                            (completion &&
                                              completion.completed) ||
                                            (val?.types ===
                                              "crossword_puzzle" &&
                                              activeAdaptiveCompleteDetails.crossWord) ||
                                            (val?.types ===
                                              "crossword_dragger" &&
                                              activeAdaptiveCompleteDetails.crossDragger)
                                          ) {
                                            return <span>Completed</span>;
                                          } else {
                                            return <span>Incomplete</span>;
                                          }
                                        })()}
                                      </span>
                                    )}
                                </div>
                              </div>
                            </button>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* <div
              className={`component-selection-collapse d-flex ${
                currentlayer === "layer3" || comButClicked !== 0
                  ? "btm-80"
                  : "btm-26"
              }`}>
              <button
                onClick={() => setIsCollapse((prev) => !prev)}
                className="cursor-ptr">
                <Image
                  src={
                    isCollapse
                      ? icons[0].collapseIconLeft
                      : icons[0].collapseIconRight
                  }
                  width={16}
                  height={16}
                  alt=""
                />
                {isCollapse ? (
                  ""
                ) : (
                  <span className="collapse-para">Collapse</span>
                )}
              </button>
            </div> */}
          </div>
        ) : (
          ""
        )}

        {isShowExamOverviewPopup && (
          <ExamOverviewPopup
            isShowExamOverviewPopup={isShowExamOverviewPopup}
            setIsShowExamOverviewPopup={setIsShowExamOverviewPopup}
            mcqCount={mcqCount}
            qaCount={qaCount}
            examTopicsData={examOverviewData}
            comselectval={comselectval}
            fullScreenRef={fullScreenRef}
          />
        )}

        <LoginIndicationPopUp
          openLoginIndicationPopup={openLoginIndicationPopup}
          setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
          fullScreenRef={fullScreenRef}
        />

        {subscriptionOpen && (
          <SubscriptionPopup
            subscriptionOpen={subscriptionOpen}
            setsubscriptionOpen={setsubscriptionOpen}
          />
        )}
      </div>
    )
  );
};

export default ComponentSelection;

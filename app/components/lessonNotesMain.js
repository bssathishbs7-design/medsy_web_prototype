"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/lessonNotesMain.scss";
import { FullScreen, useFullScreenHandle } from "react-full-screen";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import getPagesList from "../helper/apicalls/components/mainPageRenderer";
const SecondHeader = dynamic(() => import("./secondHeader"));
const ComponentSelection = dynamic(() => import("./componentSelection"));
const McqPrevNext = dynamic(() => import("./mcqPrevNext"));
const MainPageRender = dynamic(() => import("./mainPageRenderer"));
const LoginIndicationPopUp = dynamic(() =>
  import("../components/loginIndicationPopUp")
);
const SaveSuccessPopUp = dynamic(() => import("./saveSuccessPopUp"));
const McqCompletionPopup = dynamic(() =>
  import("../common/mcqCompletionPopup")
);

import { getComponentCompletionStatus } from "../helper/apicalls/common/componentCompletion";

import {
  chatApi,
  getIpAddress,
  chatClearApi,
} from "../helper/apicalls/common/lessonNotes";

import StudyTimeApi, {
  studyTimeSubjectApi,
} from "../helper/apicalls/common/studyTime";

import {
  loginCoinsApi,
  getComponentsPermissions,
} from "../helper/apicalls/common/loginCoins";

import StudyModeImg from "../../public/assests/images/studymode.png";
import ShortNotesImg from "../../public/assests/images/shortNotes.png";
import LongQuestionImg from "../../public/assests/images/longQuestion.png";
import LessonNotesImg from "../../public/assests/images/lessonNotes.png";
import McqImg from "../../public/assests/images/mcq.png";
import PulseImg from "../../public/assests/images/Pulse.png";
import getPagesMarkDownData from "../helper/apicalls/components/commonMarkDownRenderer";
import { isTokenValid } from "../commonFunction/commonFunction";

const LessonNotesMain = ({ layerscount, selectionData, has_3_layers }) => {
  const token = Cookies.get("token");
  const newuser = Cookies.get("newuser");
  const isNewuser = newuser == "true" ? true : false;
  const path = usePathname();
  const pathnames = path.split("/").filter((val) => val != "");
  const courseInParams =
    pathnames.length > 1 && pathnames.includes("learn") ? pathnames[2] : "";
  const course = Cookies.get("course") || courseInParams;
  const handle = useFullScreenHandle();
  const [isCollapse, setIsCollapse] = useState(() => {
    const savedCollapseState =
      typeof window != "undefined" && window.localStorage.getItem("isCollapse");
    return savedCollapseState !== null ? JSON.parse(savedCollapseState) : true;
  });
  const [isActivitySidebarCollapsed, setIsActivitySidebarCollapsed] =
    useState(false);
  useEffect(() => {
    const smallScreen = window.matchMedia("(max-width: 1024px)");
    const screenOrientation = window.matchMedia("(orientation: portrait)");
    const updateSidebar = () => {
      setIsActivitySidebarCollapsed(smallScreen.matches);
      if (smallScreen.matches) setIsCollapse(false);
    };
    updateSidebar();
    smallScreen.addEventListener("change", updateSidebar);
    screenOrientation.addEventListener("change", updateSidebar);
    return () => {
      smallScreen.removeEventListener("change", updateSidebar);
      screenOrientation.removeEventListener("change", updateSidebar);
    };
  }, []);
  const [shortNotesValue, setshortNotesValue] = useState(0);
  const [comselectval, setcomselectval] = useState("Lesson Notes");
  const [conversationalId, setconversationalId] = useState("");
  const [mcqId, setmcqId] = useState("");
  const [singleMcqId, setsingleMcqId] = useState("");
  const [fillupsId, setfillupsId] = useState("");
  const [getImagesId, setgetImagesId] = useState("");
  const [comButClicked, setComButClicked] = useState(0);
  const [getVideosId, setgetVideosId] = useState("");
  const [lessonNotedId, setlessonNotedId] = useState("");
  const [suggestionId, setsuggestionId] = useState("");
  const [isComponentIconClicked, setisComponentIconClicked] = useState(false);
  const [studymode, setstudymode] = useState(false);
  const [pulseId, setpulseId] = useState("");
  const [shortnotesId, setshortnotesId] = useState("");
  const [longQuestionId, setlongQuestionId] = useState("");
  const [lessonNotesComId, setlessonNotesComId] = useState("");
  const [newselectionData, setnewselectionData] = useState([]);
  const [newselectionIdData, setnewselectionIdData] = useState([]);
  const [chatId, setchatId] = useState("");
  const [chatValue, setchatValue] = useState("");
  const [isChatLoading, setisChatLoading] = useState(false);
  const [chatData, setchatData] = useState([]);
  const [ip, setip] = useState("");
  const [onTimeMcqsData, setonTimeMcqsData] = useState([]);
  const [onTimeMcqsClicked, setonTimeMcqsClicked] = useState(0);
  const [onTimeMcqsExpand, setonTimeMcqsExpand] = useState();
  const [mcqColor, setmcqColor] = useState(0);
  const [mcqSelectedOptions, setmcqSelectedOptions] = useState({});
  const [onTimeMcqTotalMarks, setonTimeMcqTotalMarks] = useState(0);
  const [componentCompletionStatus, setcomponentCompletionStatus] = useState(
    []
  );
  const [testSeriesListColor, settestSeriesListColor] = useState(0);
  const [testSeriesTotalMarks, settestSeriesTotalMarks] = useState(0);
  const [testSeriesClicked, settestSeriesClicked] = useState(0);
  const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
    useState(false);
  const [onTimeMcqCompletionData, setonTimeMcqCompletionData] = useState([]);
  const [isSaved, setSaved] = useState(false);
  const [isMcqCompletionPopupOpen, setIsMcqCompletionPopupOpen] =
    useState(false);

  const mcqCompletionPopupContent =
    "You have successfully completed the Mcq. Please wait a few minutes the Adaptive Learning section will appear shortly for you to attempt the exam";

  const [componentcompletedNames, setcomponentcompletedNames] = useState([]);
  const [isOnTimeValidationCompleted, setisOnTimeValidationCompleted] =
    useState(false);
  const [selectiondata, setselectiondata] = useState([]);

  const [isLoading, setisLoading] = useState(false);

  const [pagesData, setpagesData] = useState([]);
  const [isMcqRetake, setisMcqRetake] = useState(false);

  const [timeSpendForEachMcq, settimeSpendForEachMcq] = useState([]);
  const [testSeriesData, settestSeriesData] = useState([]);
  const [testSeriesCompletionData, settestSeriesCompletionData] =
    useState(null);
  const [testSeriesExpand, settestSeriesExpand] = useState(false);
  const [componentsPermissionData, setcomponentsPermissionData] = useState([]);
  const [deepDiveSummarizeData, setdeepDiveSummarizeData] = useState({});
  const [deepDiveSummarizeType, setdeepDiveSummarizeType] = useState("");
  const [isSummarizeHasAccess, setisSummarizeHasAccess] = useState(false);
  const [isDeepDiveHasAccess, setisDeepDiveHasAccess] = useState(false);
  const [isTestCardClicked, setisTestCardClicked] = useState(false);
  const [result, setResult] = useState([]);
  const [examMcqPercentage, setexamMcqPercentage] = useState(null);
  const [isExamMcqCompleted, setIsExamMcqCompleted] = useState(false);
  const [isExamDescriptive, setIsExamDescriptive] = useState(false);
  const [componentPageType, setcomponentPageType] = useState("");
  // const [isAdaptiveLearningAvailable, setIsAdaptiveLearningAvailable] =
  //   useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [pageListData, setpageListData] = useState([]);

  const [isAdaptiveSubmitted, setIsAdaptiveSubmitted] = useState(false);
  const [relatedVideosData, setRelatedVideosData] = useState([]);
  const [pageContentId, setPageContentId] = useState("");
  const [isShowAnswersClicked, setisShowAnswersClicked] = useState(false);

  const fullScreenRef = useRef(null);

  let isLessonNotesPage = true;

  const messagesEndRef = useRef(null);

  const currentlayer = layerscount;
  // (pathnames?.length === 7 && layerscount?.has_3_layers) ||
  // (pathnames?.length === 6 && !layerscount?.has_3_layers)
  //   ? "layer3"
  //   : (pathnames?.length === 6 && layerscount?.has_3_layers) ||
  //     (pathnames?.length === 5 && !layerscount?.has_3_layers)
  //   ? "layer2"layerscount
  //   : (pathnames?.length === 5 && layerscount?.has_3_layers) ||
  //     (pathnames?.length === 4 && !layerscount?.has_3_layers)
  //   ? "layer1"
  //   : "";

  const newSelectionData = (pagesData) => {
    const selectiondata = [
      {
        icon: "/assests/svg/topicsIcon.svg",
        iconSelect: "/assests/svg/topicsIconSelect.svg",
        name: "Lesson Notes",
        sections: pagesData.filter(
          (val) => val?.name == "Lesson Notes" && val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter((val) => val?.name == "Lesson Notes"),
      },
      {
        icon: "/assests/svg/mcqIcon.svg",
        iconSelect: "/assests/svg/mcqIconSelect.svg",
        name: "MCQ",
        sections: pagesData.filter(
          (val) => val?.name == "MCQ" && val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter((val) => val?.name == "MCQ"),
      },
      {
        icon: "/assests/svg/longQnsIcon.svg",
        iconSelect: "/assests/svg/longQnsIconSelect.svg",
        name: "Long Question",
        sections: pagesData.filter(
          (val) => val?.name == "Long Question" && val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter((val) => val?.name == "Long Question"),
      },
      {
        icon: "/assests/svg/shortNotesIcon.svg",
        iconSelect: "/assests/svg/shortNotesIconSelect.svg",
        name: "Short Notes",
        sections: pagesData.filter(
          (val) => val?.name == "Short Notes" && val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter((val) => val?.name == "Short Notes"),
      },
      {
        name: "Pulse",
        icon: "/assests/svg/pulseIcon.svg",
        iconSelect: "/assests/svg/pulseIconSelect.svg",
        sections: pagesData.filter(
          (val) => val?.name == "Pulse" && val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter((val) => val?.name == "Pulse"),
      },

      {
        name: "Image Search",
        icon: "/assests/svg/pulseIcon.svg",
        iconSelect: "/assests/svg/pulseIconSelect.svg",
        sections: pagesData.filter(
          (val) => val?.name == "Image Search" && val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter((val) => val?.name == "Image Search"),
      },
      {
        name: "Video Search",
        icon: "/assests/svg/pulseIcon.svg",
        iconSelect: "/assests/svg/pulseIconSelect.svg",
        sections: pagesData.filter(
          (val) => val?.name == "Video Search" && val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter((val) => val?.name == "SVideo Search"),
      },
      {
        name: "Test Series",
        icon: "/assests/svg/pulseIcon.svg",
        iconSelect: "/assests/svg/pulseIconSelect.svg",
        sections: pagesData.filter(
          (val) => val?.name == "Test Series" && val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter((val) => val?.name == "Test Series"),
      },
      {
        name: "Conversational Analysis Fill Ups",
        icon: "/assests/svg/pulseIcon.svg",
        iconSelect: "/assests/svg/pulseIconSelect.svg",
        sections: pagesData.filter(
          (val) =>
            val?.name == "Conversational Analysis Fill Ups" &&
            val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter(
          (val) => val?.name == "Conversational Analysis Fill Ups"
        ),
      },
      {
        name: "Conversational Analysis",
        icon: "/assests/svg/pulseIcon.svg",
        iconSelect: "/assests/svg/pulseIconSelect.svg",
        sections: pagesData.filter(
          (val) =>
            val?.name == "Conversational Analysis" &&
            val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter(
          (val) => val?.name == "Conversational Analysis"
        ),
      },
      {
        name: "Conversational Analysis MCQ",
        icon: "/assests/svg/pulseIcon.svg",
        iconSelect: "/assests/svg/pulseIconSelect.svg",
        sections: pagesData.filter(
          (val) =>
            val?.name == "Conversational Analysis MCQ" &&
            val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter(
          (val) => val?.name == "Conversational Analysis MCQ"
        ),
      },
    ];

    // console.log(selectiondata);

    setselectiondata(selectiondata);
    const newDataArray = [];
    const newDataIdArray = [];
    const data = selectiondata?.map((val) => {
      return pagesData?.filter((item) => {
        if (
          item?.name?.toLowerCase().replace(/\s/g, "") ===
          val?.name?.toLowerCase().replace(/\s/g, "")
        ) {
          newDataArray.push(val);
          newDataIdArray.push(item);

          return "";
        }
      });
    });

    setnewselectionIdData(newDataIdArray);

    const sortedData = [...newDataArray].sort(
      (a, b) => Number(a.sequence[0].sequence) - Number(b.sequence[0].sequence)
    );

    // setnewselectionData(order);
    return sortedData;
  };

  const dependendComponents = [
    "Conversational Analysis Fill Ups",
    "Conversational Analysis",
    "Conversational Analysis MCQ",
    "Image Search",
    "Video Search",
  ];
  const filterData = isLessonNotesPage
    ? newselectionData.filter((val) => !dependendComponents.includes(val?.name))
    : newselectionData;

  // const componentCompletedNames = () => {
  //   const completedData = [];
  //   const data =
  //     componentCompletionStatus?.length > 0 &&
  //     componentCompletionStatus?.map((val) =>
  //       completedData.push(
  //         val?.component?.name?.replaceAll(" ", "").toLowerCase()
  //       )
  //     );

  //   setcomponentcompletedNames(completedData);
  // };
  const getCompletionStatus = async () => {
    if (isTokenValid(token)) {
      try {
        const res = await getComponentCompletionStatus(
          pathnames[pathnames?.length - 1],
          currentlayer,
          token
        );
        const data = await res.json();
        const finalData = Array.isArray(data) ? data[0] : data;
        const sortedData = [...finalData?.data].sort(
          (a, b) => Number(a.sequence) - Number(b.sequence)
        );

        sortedData && setcomponentCompletionStatus(sortedData);
      } catch (error) {
        console.log(error);
      }
    }
  };
  // const componentCompletion = async () => {
  //   try {
  //     await componentCompletionApi(
  //       pathnames[pathnames?.length - 1],
  //       currentlayer,
  //       newselectionIdData[comButClicked]?.id,
  //       token
  //     );
  //     getCompletionStatus();
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };
  const getIP = async () => {
    try {
      const res = await getIpAddress();
      const data = await res.json();
      const randomNum = Math.floor(Math.random() * 100000);
      setip(data?.ip || `${randomNum}`);
    } catch (error) {
      console.log(error);
    }
  };

  const chatWithMedsy = async () => {
    try {
      setisChatLoading(true);
      setchatData((prev) =>
        prev?.length > 0
          ? [...prev, { message: chatValue }]
          : [{ message: chatValue }]
      );
      const res = await chatApi(
        pathnames[pathnames?.length - 1],
        currentlayer,
        { message: chatValue },
        ip,
        pagesData[comButClicked]?.child_pages?.length > 0
          ? pagesData[comButClicked]?.child_pages[shortNotesValue]?.id
          : pagesData[comButClicked]?.id,
        token
      );

      setchatValue("");
      const data = await res.json();
      setchatData((prev) =>
        prev?.length > 0
          ? [
              ...prev,
              {
                system:
                  data?.length > 0
                    ? data
                    : "Server unreachable please try again",
              },
            ]
          : [
              {
                system:
                  data?.length > 0
                    ? data
                    : "Server unreachable please try again",
              },
            ]
      );
    } catch (error) {
      console.log(error);
    } finally {
      setisChatLoading(false);
    }
  };

  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     try {
  //       !lessonNotesComId[0]?.dependent &&
  //         isLessonNotesPage &&
  //         timeSpendApi(
  //           pathnames[pathnames?.length - 1],
  //           currentlayer,
  //           lessonNotesComId[0]?.id,
  //           token
  //         );
  //     } catch (error) {
  //       console.log(error);
  //     }
  //   }, 120000);

  //   return () => {
  //     clearInterval(interval);
  //   };
  // }, [lessonNotesComId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatValue]);

  // useEffect(() => {
  //   const studytimefunc = setInterval(() => {
  //     try {
  //       if (pathnames[3]) {
  //         studyTimeSubjectApi(pathnames[3], token);
  //       } else {
  //         StudyTimeApi(token);
  //       }
  //     } catch (err) {
  //       console.log(err);
  //     }
  //   }, 120000);

  //   return () => {
  //     clearInterval(studytimefunc);
  //   };
  // }, []);

  useEffect(() => {
    getCompletionStatus();
    getIP();
  }, []);
  // useEffect(() => {
  //   isLessonNotesPage &&
  //     ip?.length > 0 &&
  //     token &&
  //     chatClearApi(
  //       pathnames[pathnames?.length - 1],
  //       chatId,
  //       currentlayer,
  //       ip,
  //       token
  //     );
  // }, [ip]);

  // useEffect(() => {
  //   componentCompletedNames();
  // }, [componentCompletionStatus]);

  // const onTimeMcqcompletionStatus = async () => {
  //   try {
  //     const res = await getOnTimeMcqCompletionStatus(
  //       pathnames[pathnames?.length - 1],
  //       currentlayer,
  //       token
  //     );
  //     const data = await res.json();
  //     setonTimeMcqTotalMarks(
  //       data && {
  //         scored_marks: data?.scored_marks,
  //         total_marks: data?.total_marks,
  //       }
  //     );
  //     // setisOnTimeValidationCompleted(data?.completed);
  //     setisOnTimeValidationCompleted(false);
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };
  // const onTimeMcqCompletionFunc = async (marks) => {
  //   const data = {
  //     layer3: pathnames[pathnames?.length - 1],
  //     completed: true,
  //     total_marks: onTimeMcqsData?.length,
  //     scored_marks: marks,
  //   };
  //   try {
  //     await onTimeMcqCompletion(data, mcqId[0]?.id, token);
  //     onTimeMcqcompletionStatus();
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  // const validateMcq = () => {
  //   let mark = 0;

  //   const validationArray = onTimeMcqsData?.map((val, key) => {
  //     if (mcqSelectedOptions[`${key}`] == val?.answer) {
  //       // setonTimeMcqTotalMarks((prev) => prev + 1);

  //       // console.log(mcqSelectedOptions[`${key}`], val?.answer);

  //       mark = mark + 1;
  //     }
  //     return key;
  //   });

  //   onTimeMcqCompletionFunc(mark);

  //   // return true;
  // };

  useEffect(() => {
    const driverObj = driver({
      showProgress: false,
      nextBtnText: "Next",
      prevBtnText: "Previous",

      onPopoverRender: (popover, { config, state }) => {
        const pagination = document.createElement("div");
        const popOverLastChild = document.querySelector(
          ".driver-popover-navigation-btns"
        ).lastChild;

        pagination.classList.add("driver-pagination-container");
        const sampleArray = Array.from(
          { length: driverObj.getConfig().steps.length },
          () => 0
        );
        sampleArray?.map((val, key) => {
          const pageItem = document.createElement("span");
          pageItem.classList.add(
            `${
              driverObj.getActiveIndex() == key
                ? "driver-pagination-item-current"
                : "driver-pagination-item"
            }`
          );
          pagination.appendChild(pageItem);
          return;
        });
        popover.footerButtons.insertBefore(pagination, popOverLastChild);
      },
      steps: [
        {
          element: "#study-mode-btn",
          popover: {
            title: "Study mode",
            description: `  <img src=${StudyModeImg?.src} alt="alt"  />
            <p>Here you can switch between normal view and study mode for better concentration</p>`,
            side: "left",
            align: "start",
          },
        },
        {
          element: "#lesson-notes",
          popover: {
            title: "Lesson Notes",
            description: `  <img src=${LessonNotesImg?.src} alt="alt"  />
            <p>Here you can switch between normal view and study mode for better concentration</p>`,
            side: "left",
            align: "start",
          },
        },
        {
          element: "#mcq-container",
          popover: {
            title: "Mcq",
            description: `  <img src=${McqImg?.src} alt="alt"  />
            <p>Here you can switch between normal view and study mode for better concentration</p>`,
            side: "left",
            align: "start",
          },
        },
        {
          element: "#long-questions",
          popover: {
            title: "Long Questions",
            description: `  <img src=${LongQuestionImg?.src} alt="alt"  />
            <p>Here you can switch between normal view and study mode for better concentration</p>`,
            side: "left",
            align: "start",
          },
        },
        {
          element: "#short-notes",
          popover: {
            title: "Short Notes",
            description: `  <img src=${ShortNotesImg?.src} alt="alt"  />
            <p>Here you can switch between normal view and study mode for better concentration</p>`,
            side: "left",
            align: "start",
          },
        },
        {
          element: "#pulse",
          popover: {
            title: "Pulse",
            description: `  <img src=${PulseImg?.src} alt="alt"  />
            <p>Here you can switch between normal view and study mode for better concentration</p>`,
            side: "left",
            align: "start",
          },
        },
      ],
    });
    selectionData?.length > 0 && isNewuser && driverObj.drive();
  }, []);

  // useEffect(() => {
  //   onTimeMcqcompletionStatus();
  // }, []);

  const getPagesData = async (course, currentlayer) => {
    setisLoading(true);
    try {
      let courseKey = course ? course : pathnames[2];
      let key = pathnames[pathnames.length - 1];
      const res = await getPagesList(courseKey, currentlayer, key, token);
      const data = await res.json();

      const sortedData = [...data].sort(
        (a, b) => Number(a.sequence) - Number(b.sequence)
      );

      // const selectedSequence = Cookies.get("sequence");
      // const selectedSequenceData = sortedData.find(
      //   (item) => item.sequence === selectedSequence
      // );

      // setcomselectval(
      //   selectedSequenceData ? selectedSequenceData?.name : sortedData[0]?.name
      // );
      // setonTimeMcqsExpand(
      //   selectedSequenceData ? selectedSequenceData?.name : null
      // );
      setpagesData(sortedData);
      setpageListData(sortedData);

      // const selectData = newSelectionData(data);

      // setnewselectionData(selectData);
    } catch (error) {
      console.log(error);
    }
    setisLoading(false);
  };
  const manageCoinsDuringLogin = async () => {
    const payload = {
      action: "login",
      course: course,
    };
    try {
      const res = await loginCoinsApi(payload, token);
      localStorage.setItem("loginCoin", true);
    } catch (error) {
      console.log(error);
    }
  };

  const getComponentsPermissionsData = async () => {
    if (isTokenValid(token) && course) {
      try {
        const res = await getComponentsPermissions(token, course, pathnames[3]);
        const data = await res.json();
        setcomponentsPermissionData(
          data && data?.user_subscription?.subscription?.categories
        );
      } catch (error) {
        console.log(error);
      }
    }
  };
  useEffect(() => {
    getPagesData(course, currentlayer);
    getComponentsPermissionsData();
    const loginCoinVal = localStorage.getItem("loginCoin");
    !loginCoinVal && manageCoinsDuringLogin();
  }, []);

  const samp =
    pagesData[comButClicked]?.child_pages?.length > 0
      ? pagesData[comButClicked]?.child_pages[shortNotesValue]?.types
      : pagesData[comButClicked]?.types;
  const currentPageType =
    pagesData[comButClicked]?.child_pages?.length > 0
      ? pagesData[comButClicked]?.child_pages[shortNotesValue]?.types
      : pagesData[comButClicked]?.types;

  const pageId =
    pagesData[comButClicked]?.child_pages?.length > 0
      ? pagesData[comButClicked]?.child_pages[shortNotesValue]?.id
      : pagesData[comButClicked]?.id;

  const getRelatedVideosData = () => {
    setisLoading(true);
    let courseKey = course ? course : pathnames[2];
    let key = pathnames[pathnames.length - 1];
    getPagesMarkDownData(
      courseKey,
      currentlayer,
      key,
      pageId,
      token,
      currentPageType
    )
      .then((res) => {
        // console.log(res[0],"mark");
        setRelatedVideosData(res?.length > 0 && res);
        setisLoading(false);
      })
      .catch((err) => console.log(err));
  };

  useEffect(() => {
    if (currentPageType === "related_videos") {
      getRelatedVideosData();
    }
  }, [currentPageType]);

  // useEffect(() => {
  //   const sequence = Cookies.get("sequence");
  //   const newSequence = parseInt(sequence);
  //   console.log(newSequence);
  //   if (newSequence) {
  //     setComButClicked(newSequence);
  //   }
  // }, []);

  return (
    <>
      <LoginIndicationPopUp
        openLoginIndicationPopup={openLoginIndicationPopup}
        setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
      />
      <div
        className="lesson-notes-main-contioner d-flex-gap-col"
        id="lesson-notes-main-contioner">
        <FullScreen handle={handle}>
          <div ref={fullScreenRef}>
            <SecondHeader
              handle={handle}
              layerscount={layerscount}
              lessonNotedId={lessonNotedId}
              setisComponentIconClicked={setisComponentIconClicked}
              setComButClicked={setComButClicked}
              comButClicked={comButClicked}
              setcomselectval={setcomselectval}
              selectionData={filterData}
              isLessonNotesPage={isLessonNotesPage}
              // componentCompletion={componentCompletion}
              setonTimeMcqsExpand={setonTimeMcqsExpand}
              pageType={pagesData[comButClicked]?.types}
              pageId={
                Cookies.get("pageId") ||
                (pagesData[comButClicked]?.child_pages?.length > 0
                  ? pagesData[comButClicked]?.child_pages[shortNotesValue]?.id
                  : pagesData[comButClicked]?.id)
              }
              currentlayer={currentlayer}
              fullScreenRef={fullScreenRef}
              pagesData={pagesData}
              has_3_layers={has_3_layers}
              getCompletionStatus={getCompletionStatus}
              shortNotesValue={shortNotesValue}
              setshortNotesValue={setshortNotesValue}
              setcomponentPageType={setcomponentPageType}
              pageListData={pageListData}
              setmcqSelectedOptions={setmcqSelectedOptions}
              componentsPermissionData={componentsPermissionData}
            />

            <div className={`lesson-notes-body-container d-flex-gap-row `}>
              <div
                className={
                  studymode
                    ? `lesson-notes-left-container lesson-notes-left-container-study-mode w-100 ${
                        comselectval == "MCQ" &&
                        "lesson-notes-mcq-left-container"
                      }`
                    : `lesson-notes-left-container w-100 ${
                        (comselectval == "MCQ" ||
                          currentPageType === "related_videos") &&
                        "lesson-notes-mcq-left-container"
                      }`
                }>
                <MainPageRender
                  isLoading={isLoading}
                  currentlayer={currentlayer}
                  pagesData={pagesData}
                  filteredselectionData={newselectionData}
                  comselectval={comselectval}
                  comButClicked={comButClicked}
                  shortNotesValue={shortNotesValue}
                  onTimeMcqsClicked={onTimeMcqsClicked}
                  setmcqSelectedOptions={setmcqSelectedOptions}
                  setonTimeMcqsData={setonTimeMcqsData}
                  isOnTimeValidationCompleted={isOnTimeValidationCompleted}
                  isLessonNotespage={true}
                  onTimeMcqTotalMarks={onTimeMcqTotalMarks}
                  setonTimeMcqTotalMarks={setonTimeMcqTotalMarks}
                  settimeSpendForEachMcq={settimeSpendForEachMcq}
                  timeSpendForEachMcq={timeSpendForEachMcq}
                  chatData={chatData}
                  isChatLoading={isChatLoading}
                  mcqSelectedOptions={mcqSelectedOptions}
                  setisOnTimeValidationCompleted={
                    setisOnTimeValidationCompleted
                  }
                  studymode={studymode}
                  onTimeMcqCompletionData={onTimeMcqCompletionData}
                  setonTimeMcqCompletionData={setonTimeMcqCompletionData}
                  isMcqRetake={isMcqRetake}
                  setisMcqRetake={setisMcqRetake}
                  testSeriesData={testSeriesData}
                  settestSeriesData={settestSeriesData}
                  settestSeriesClicked={settestSeriesClicked}
                  testSeriesClicked={testSeriesClicked}
                  testSeriesTotalMarks={testSeriesTotalMarks}
                  settestSeriesTotalMarks={settestSeriesTotalMarks}
                  testSeriesListColor={testSeriesListColor}
                  settestSeriesListColor={settestSeriesListColor}
                  testSeriesCompletionData={testSeriesCompletionData}
                  settestSeriesCompletionData={settestSeriesCompletionData}
                  componentsPermissionData={componentsPermissionData}
                  componentCompletionStatus={componentCompletionStatus}
                  setchatData={setchatData}
                  setdeepDiveSummarizeData={setdeepDiveSummarizeData}
                  deepDiveSummarizeType={deepDiveSummarizeType}
                  setisDeepDiveHasAccess={setisDeepDiveHasAccess}
                  setisSummarizeHasAccess={setisSummarizeHasAccess}
                  getCompletionStatus={getCompletionStatus}
                  setchatValue={setchatValue}
                  chatWithMedsy={chatWithMedsy}
                  chatValue={chatValue}
                  setdeepDiveSummarizeType={setdeepDiveSummarizeType}
                  deepDiveSummarizeData={deepDiveSummarizeData}
                  isDeepDiveHasAccess={isDeepDiveHasAccess}
                  isSummarizeHasAccess={isSummarizeHasAccess}
                  pageType={pagesData[comButClicked]?.types}
                  setisTestCardClicked={setisTestCardClicked}
                  isTestCardClicked={isTestCardClicked}
                  result={result}
                  setResult={setResult}
                  examMcqPercentage={examMcqPercentage}
                  isExamMcqCompleted={isExamMcqCompleted}
                  setIsExamMcqCompleted={setIsExamMcqCompleted}
                  setonTimeMcqsClicked={setonTimeMcqsClicked}
                  setcolor={setmcqColor}
                  isExamDescriptive={isExamDescriptive}
                  setIsExamDescriptive={setIsExamDescriptive}
                  setexamMcqPercentage={setexamMcqPercentage}
                  showAnswer={showAnswer}
                  setShowAnswer={setShowAnswer}
                  fullScreenRef={fullScreenRef}
                  isAdaptiveSubmitted={isAdaptiveSubmitted}
                  relatedVideosData={relatedVideosData}
                  setPageContentId={setPageContentId}
                  setisShowAnswersClicked={setisShowAnswersClicked}
                  isShowAnswersClicked={isShowAnswersClicked}
                  setComButClicked={setComButClicked}
                />
                <div ref={messagesEndRef} />
              </div>
              <div
                className={
                  `${
                    isCollapse
                      ? "lesson-notes-right-container lesson-collapse"
                      : "lesson-notes-right-container"
                  } ${
                    isActivitySidebarCollapsed
                      ? "activity-sidebar-collapsed"
                      : ""
                  }`
                }>
                <ActivitySidebarHandle collapsed={isActivitySidebarCollapsed} onChange={setIsActivitySidebarCollapsed} />
                <ComponentSelection
                  shortNotesValue={shortNotesValue}
                  setcomselectval={setcomselectval}
                  setshortNotesValue={setshortNotesValue}
                  filteredselectionData={pagesData}
                  selectionData={selectionData}
                  isCollapse={isCollapse}
                  setIsCollapse={setIsCollapse}
                  setconversationalId={setconversationalId}
                  comButClicked={comButClicked}
                  setComButClicked={setComButClicked}
                  setmcqId={setmcqId}
                  setfillupsId={setfillupsId}
                  setsingleMcqId={setsingleMcqId}
                  setgetImagesId={setgetImagesId}
                  setgetVideosId={setgetVideosId}
                  setstudymode={setstudymode}
                  setsuggestionId={setsuggestionId}
                  studymode={studymode}
                  layerscount={layerscount}
                  isComponentIconClicked={isComponentIconClicked}
                  setisComponentIconClicked={setisComponentIconClicked}
                  isLessonNotesPage={isLessonNotesPage}
                  setlongQuestionId={setlongQuestionId}
                  setpulseId={setpulseId}
                  setshortnotesId={setshortnotesId}
                  // componentcompletedNames={componentcompletedNames}
                  componentCompletionStatus={componentCompletionStatus}
                  setlessonNotesComId={setlessonNotesComId}
                  setonTimeMcqsData={setonTimeMcqsData}
                  setchatId={setchatId}
                  onTimeMcqsData={onTimeMcqsData}
                  setonTimeMcqsClicked={setonTimeMcqsClicked}
                  setonTimeMcqsExpand={setonTimeMcqsExpand}
                  onTimeMcqsExpand={onTimeMcqsExpand}
                  setcolor={setmcqColor}
                  color={mcqColor}
                  mcqSelectedOptions={mcqSelectedOptions}
                  setmcqSelectedOptions={setmcqSelectedOptions}
                  // validateMcq={validateMcq}
                  isOnTimeValidationCompleted={isOnTimeValidationCompleted}
                  currentlayer={currentlayer}
                  onTimeMcqCompletionData={onTimeMcqCompletionData}
                  isMcqRetake={isMcqRetake}
                  setisMcqRetake={setisMcqRetake}
                  testSeriesData={testSeriesData}
                  settestSeriesExpand={settestSeriesExpand}
                  testSeriesExpand={testSeriesExpand}
                  settestSeriesListColor={settestSeriesListColor}
                  testSeriesListColor={testSeriesListColor}
                  testSeriesCompletionData={testSeriesCompletionData}
                  settestSeriesClicked={settestSeriesClicked}
                  isTestCardClicked={isTestCardClicked}
                  setResult={setResult}
                  setexamMcqPercentage={setexamMcqPercentage}
                  componentPageType={componentPageType}
                  setcomponentPageType={setcomponentPageType}
                  comselectval={comselectval}
                  result={result}
                  setShowAnswer={setShowAnswer}
                  showAnswer={showAnswer}
                  isExamMcqCompleted={isExamMcqCompleted}
                  pageId={pageId}
                  currentPageType={currentPageType}
                  setisShowAnswersClicked={setisShowAnswersClicked}
                  isShowAnswersClicked={isShowAnswersClicked}
                  fullScreenRef={fullScreenRef}
                  componentsPermissionData={componentsPermissionData}
                />
              </div>
            </div>
            {/* {pagesData[comButClicked]?.types == "content" && (
              <Chat
                setchatValue={setchatValue}
                chatWithMedsy={chatWithMedsy}
                chatValue={chatValue}
                componentsPermissionData={componentsPermissionData}
                isChatLoading={isChatLoading}
                setdeepDiveSummarizeType={setdeepDiveSummarizeType}
                deepDiveSummarizeType={deepDiveSummarizeType}
                deepDiveSummarizeData={deepDiveSummarizeData}
                currentlayer={currentlayer}
                isDeepDiveHasAccess={isDeepDiveHasAccess}
                isSummarizeHasAccess={isSummarizeHasAccess}
              />
            )} */}

            {(isMcqRetake
              ? true
              : pagesData[comButClicked]?.types == "mcq" &&
                (onTimeMcqCompletionData?.length == 0 ||
                  !isExamMcqCompleted)) &&
              onTimeMcqsData?.length > 0 && (
                <McqPrevNext
                  setonTimeMcqsClicked={setonTimeMcqsClicked}
                  onTimeMcqsClicked={onTimeMcqsClicked}
                  setcolor={setmcqColor}
                  onTimeMcqsData={onTimeMcqsData}
                  mcqSelectedOptions={mcqSelectedOptions}
                  // validateMcq={validateMcq}
                  // onTimeMcqCompletionFunc={onTimeMcqCompletionFunc}
                  settimeSpendForEachMcq={settimeSpendForEachMcq}
                  timeSpendForEachMcq={timeSpendForEachMcq}
                  onTimeMcqTotalMarks={onTimeMcqTotalMarks}
                  currentlayer={currentlayer}
                  pageId={pagesData[comButClicked]?.id}
                  setonTimeMcqCompletionData={setonTimeMcqCompletionData}
                  isMcqRetake={isMcqRetake}
                  setisMcqRetake={setisMcqRetake}
                  isExamDescriptive={isExamDescriptive}
                  result={result}
                  getCompletionStatus={getCompletionStatus}
                  componentPageType={componentPageType}
                  showAnswer={showAnswer}
                  setSaved={setSaved}
                  setIsMcqCompletionPopupOpen={setIsMcqCompletionPopupOpen}
                  isExamMcqCompleted={isExamMcqCompleted}
                  setShowAnswer={setShowAnswer}
                  setIsExamMcqCompleted={setIsExamMcqCompleted}
                  // isAdaptiveLearningAvailable={isAdaptiveLearningAvailable}
                  // setIsAdaptiveLearningAvailable={
                  //   setIsAdaptiveLearningAvailable
                  // }
                  fullScreenRef={fullScreenRef}
                />
              )}

            {(
              isMcqRetake
                ? true
                : pagesData[comButClicked]?.types == "exam" &&
                  !isExamMcqCompleted
            ) ? (
              <McqPrevNext
                setonTimeMcqsClicked={setonTimeMcqsClicked}
                onTimeMcqsClicked={onTimeMcqsClicked}
                setcolor={setmcqColor}
                onTimeMcqsData={onTimeMcqsData}
                mcqSelectedOptions={mcqSelectedOptions}
                // validateMcq={validateMcq}
                // onTimeMcqCompletionFunc={onTimeMcqCompletionFunc}
                settimeSpendForEachMcq={settimeSpendForEachMcq}
                timeSpendForEachMcq={timeSpendForEachMcq}
                onTimeMcqTotalMarks={onTimeMcqTotalMarks}
                currentlayer={currentlayer}
                pageId={pageId}
                setonTimeMcqCompletionData={setonTimeMcqCompletionData}
                isMcqRetake={isMcqRetake}
                setisMcqRetake={setisMcqRetake}
                getCompletionStatus={getCompletionStatus}
                result={result}
                setResult={setResult}
                examMcqPercentage={examMcqPercentage}
                setexamMcqPercentage={setexamMcqPercentage}
                isExamMcqCompleted={isExamMcqCompleted}
                setIsExamMcqCompleted={setIsExamMcqCompleted}
                isExamDescriptive={isExamDescriptive}
                setIsExamDescriptive={setIsExamDescriptive}
                componentPageType={componentPageType}
                showAnswer={showAnswer}
                setSaved={setSaved}
                setIsMcqCompletionPopupOpen={setIsMcqCompletionPopupOpen}
                setShowAnswer={setShowAnswer}
                // isAdaptiveLearningAvailable={isAdaptiveLearningAvailable}
                // setIsAdaptiveLearningAvailable={setIsAdaptiveLearningAvailable}
                fullScreenRef={fullScreenRef}
              />
            ) : (
              (isMcqRetake
                ? true
                : (currentPageType == "adaptive_learning_mcq" ||
                    currentPageType === "active_recall_mcq") &&
                  !isExamMcqCompleted) && (
                <McqPrevNext
                  setonTimeMcqsClicked={setonTimeMcqsClicked}
                  onTimeMcqsClicked={onTimeMcqsClicked}
                  setcolor={setmcqColor}
                  onTimeMcqsData={onTimeMcqsData}
                  mcqSelectedOptions={mcqSelectedOptions}
                  // validateMcq={validateMcq}
                  // onTimeMcqCompletionFunc={onTimeMcqCompletionFunc}
                  settimeSpendForEachMcq={settimeSpendForEachMcq}
                  timeSpendForEachMcq={timeSpendForEachMcq}
                  onTimeMcqTotalMarks={onTimeMcqTotalMarks}
                  currentlayer={currentlayer}
                  pageId={pageId}
                  setonTimeMcqCompletionData={setonTimeMcqCompletionData}
                  isMcqRetake={isMcqRetake}
                  setisMcqRetake={setisMcqRetake}
                  getCompletionStatus={getCompletionStatus}
                  result={result}
                  setResult={setResult}
                  examMcqPercentage={examMcqPercentage}
                  setexamMcqPercentage={setexamMcqPercentage}
                  isExamMcqCompleted={isExamMcqCompleted}
                  setIsExamMcqCompleted={setIsExamMcqCompleted}
                  isExamDescriptive={isExamDescriptive}
                  setIsExamDescriptive={setIsExamDescriptive}
                  componentPageType={currentPageType}
                  showAnswer={showAnswer}
                  setIsAdaptiveSubmitted={setIsAdaptiveSubmitted}
                  pageContentId={pageContentId}
                  setSaved={setSaved}
                  setIsMcqCompletionPopupOpen={setIsMcqCompletionPopupOpen}
                  setShowAnswer={setShowAnswer}
                  // isAdaptiveLearningAvailable={isAdaptiveLearningAvailable}
                  // setIsAdaptiveLearningAvailable={
                  //   setIsAdaptiveLearningAvailable
                  // }
                  fullScreenRef={fullScreenRef}
                />
              )
            )}
          </div>
        </FullScreen>

        {isSaved && (
          <SaveSuccessPopUp
            setopen={setSaved}
            open={isSaved}
            submitted={"Submitted"}
          />
        )}
        {isMcqCompletionPopupOpen && (
          <McqCompletionPopup
            open={isMcqCompletionPopupOpen}
            setopen={setIsMcqCompletionPopupOpen}
            content={mcqCompletionPopupContent}
          />
        )}
      </div>
    </>
  );
};

export default LessonNotesMain;



/** Portrait drawer handle; desktop retains click-to-collapse behavior.
 * @param {{collapsed: boolean, onChange: (collapsed: boolean) => void}} props
 */
function ActivitySidebarHandle({ collapsed, onChange }) {
  const gesture = useRef(null);
  const skipClick = useRef(false);
  const buttonRef = useRef(null);
  const portrait = () => window.matchMedia("(max-width: 1024px) and (orientation: portrait)").matches;

  useEffect(() => {
    function cancelDrag() {
      const drag = gesture.current;
      if (!drag) return;
      gesture.current = null;
      skipClick.current = true;
      drag.panel.style.removeProperty("--activity-drawer-offset");
      drag.panel.removeAttribute("data-drawer-dragging");
      if (buttonRef.current?.hasPointerCapture(drag.id)) buttonRef.current.releasePointerCapture(drag.id);
    }
    window.addEventListener("resize", cancelDrag);
    return () => { window.removeEventListener("resize", cancelDrag); cancelDrag(); };
  }, []);

  useEffect(() => {
    function escape(event) {
      if (event.key === "Escape" && !collapsed && portrait()) {
        onChange(true);
        buttonRef.current?.focus();
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [collapsed, onChange]);

  function finish(event, cancel = false) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    if (drag.moved) {
      skipClick.current = true;
      if (!cancel) onChange(drag.offset > drag.width / 2);
    }
    drag.panel.style.removeProperty("--activity-drawer-offset");
    drag.panel.removeAttribute("data-drawer-dragging");
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return <button ref={buttonRef} type="button" className="activity-sidebar-toggle"
    aria-label={collapsed ? "Show learning activities" : "Hide learning activities"}
    title={collapsed ? "Show learning activities" : "Hide learning activities"}
    aria-expanded={!collapsed}
    onClick={(event) => {
      if (skipClick.current && event.detail !== 0) { skipClick.current = false; return; }
      onChange(!collapsed);
    }}
    onPointerDown={(event) => {
      if (!portrait() || !event.isPrimary || event.button !== 0) return;
      skipClick.current = false;
      const panel = event.currentTarget.parentElement;
      const width = panel.getBoundingClientRect().width;
      gesture.current = { panel, width, id: event.pointerId, x: event.clientX, start: collapsed ? width : 0, offset: collapsed ? width : 0, moved: false };
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={(event) => {
      const drag = gesture.current;
      if (!drag || drag.id !== event.pointerId) return;
      const delta = event.clientX - drag.x;
      if (!drag.moved && Math.abs(delta) < 6) return;
      drag.moved = true;
      drag.offset = Math.max(0, Math.min(drag.width, drag.start + delta));
      drag.panel.setAttribute("data-drawer-dragging", "true");
      drag.panel.style.setProperty("--activity-drawer-offset", `${drag.offset}px`);
    }}
    onPointerUp={finish}
    onPointerCancel={(event) => finish(event, true)}
    onLostPointerCapture={(event) => finish(event, true)}>
    <span aria-hidden="true">{collapsed ? "‹" : "›"}</span>
  </button>;
}

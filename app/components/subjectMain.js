"use client";

import React, { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/subjectMain.scss";
import Cookies from "js-cookie";
import { usePathname } from "next/navigation";
import componentCompletionApi, {
  getComponentCompletionStatusData,
  getComponentCompletionStatus,
} from "../helper/apicalls/common/componentCompletion";
import {
  getOnTimeMcqCompletionStatus,
  onTimeMcqCompletion,
} from "../helper/apicalls/common/mcqTest";
import getPagesList, {
  getSubjectList,
} from "../helper/apicalls/components/mainPageRenderer";
import { FullScreen, useFullScreenHandle } from "react-full-screen";
import { chatApi, getIpAddress } from "../helper/apicalls/common/lessonNotes";
import {
  getComponentsPermissions,
  loginCoinsApi,
} from "../helper/apicalls/common/loginCoins";
import getPagesMarkDownData from "../helper/apicalls/components/commonMarkDownRenderer";
import { isTokenValid } from "../commonFunction/commonFunction";
const SaveSuccessPopUp = dynamic(() => import("./saveSuccessPopUp"));
const ComponentSelection = dynamic(() => import("./componentSelection"), {
  ssr: false,
});
const SecondHeader = dynamic(() => import("./secondHeader"), { ssr: false });
const McqPrevNext = dynamic(() => import("./mcqPrevNext"), { ssr: false });
const MainPageRenderer = dynamic(() => import("./mainPageRenderer"), {
  ssr: false,
});
const McqCompletionPopup = dynamic(() =>
  import("../common/mcqCompletionPopup")
);

const SubjectMain = ({ data, selectionData, layerscount, has_3_layers }) => {
  const token = Cookies.get("token");
  const path = usePathname();
  const [tabletSidebarOpen, setTabletSidebarOpen] = useState(true);
  const [chatValue, setchatValue] = useState("");
  const pathnames = path.split("/").filter((v) => v != "");
  const courseInParams =
    pathnames.length > 1 && pathnames.includes("learn") ? pathnames[2] : "";

  const course = Cookies.get("course") || courseInParams;

  const [isCollapse, setIsCollapse] = useState(() => {
    const savedCollapseState =
      typeof window !== "undefined" &&
      window.localStorage.getItem("isCollapse");
    return savedCollapseState !== null ? JSON.parse(savedCollapseState) : true;
  });
  const [isGrid, setIsGrid] = useState(false);
  const [componentSel, setComponentSel] = useState(true);
  const [shortNotesValue, setshortNotesValue] = useState(0);
  const [shortNotesData, setshortNotesData] = useState("Analytical");
  const [comselectval, setcomselectval] = useState(0);
  const [comButClicked, setComButClicked] = useState(0);
  const [isComponentIconClicked, setisComponentIconClicked] = useState(false);
  const [newselectionData, setnewselectionData] = useState([]);
  const [pulseId, setpulseId] = useState("");
  const [shortnotesId, setshortnotesId] = useState("");
  const [longQuestionId, setlongQuestionId] = useState("");
  const [mcqId, setmcqId] = useState("");
  const [getImagesId, setgetImagesId] = useState("");
  const [getVideosId, setgetVideosId] = useState("");
  const [studymode, setstudymode] = useState(false);
  const handle = useFullScreenHandle();

  const [componentCompletionStatus, setcomponentCompletionStatus] = useState(
    []
  );
  const [componentCompletionCount, setcomponentCompletionCount] = useState([]);
  const [isChatLoading, setisChatLoading] = useState(false);
  const [chatData, setchatData] = useState([]);
  const [onTimeMcqsData, setonTimeMcqsData] = useState([]);
  const [onTimeMcqsClicked, setonTimeMcqsClicked] = useState(0);
  const [onTimeMcqsExpand, setonTimeMcqsExpand] = useState();
  const [mcqColor, setmcqColor] = useState(0);
  const [mcqSelectedOptions, setmcqSelectedOptions] = useState({});
  const [onTimeMcqTotalMarks, setonTimeMcqTotalMarks] = useState(0);
  const [onTimeMcqCompletionData, setonTimeMcqCompletionData] = useState([]);
  const [timeSpendForEachMcq, settimeSpendForEachMcq] = useState([]);
  const [ip, setip] = useState("");
  const [pageListData, setpageListData] = useState([]);
  const [testSeriesListColor, settestSeriesListColor] = useState(0);
  const [testSeriesTotalMarks, settestSeriesTotalMarks] = useState(0);
  const [testSeriesClicked, settestSeriesClicked] = useState(0);
  const [testSeriesData, settestSeriesData] = useState([]);
  const [testSeriesExpand, settestSeriesExpand] = useState(false);
  const [testSeriesCompletionData, settestSeriesCompletionData] =
    useState(null);
  const fullScreenRef = useRef(null);
  const [componentsPermissionData, setcomponentsPermissionData] = useState([]);
  const [isMcqRetake, setisMcqRetake] = useState(false);
  const [isOnTimeValidationCompleted, setisOnTimeValidationCompleted] =
    useState(false);
  const [pagesData, setpagesData] = useState([]);
  const [deepDiveSummarizeData, setdeepDiveSummarizeData] = useState({});
  const [deepDiveSummarizeType, setdeepDiveSummarizeType] = useState("");
  const [isSummarizeHasAccess, setisSummarizeHasAccess] = useState(false);
  const [isDeepDiveHasAccess, setisDeepDiveHasAccess] = useState(false);
  const [isTestCardClicked, setisTestCardClicked] = useState(false);
  const [result, setResult] = useState([]);
  const [examMcqPercentage, setexamMcqPercentage] = useState(0);
  const [isExamMcqCompleted, setIsExamMcqCompleted] = useState(false);
  const [isExamDescriptive, setIsExamDescriptive] = useState(false);
  const [examActionsTarget, setExamActionsTarget] = useState(null);
  const [componentPageType, setcomponentPageType] = useState("");
  // const [isAdaptiveLearningAvailable, setIsAdaptiveLearningAvailable] =
  //   useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isAdaptiveSubmitted, setIsAdaptiveSubmitted] = useState(false);
  const [relatedVideosData, setRelatedVideosData] = useState([]);
  const [isLoading, setisLoading] = useState(false);
  const [pageContentId, setPageContentId] = useState("");
  const currentlayer = layerscount;
  const [isSaved, setSaved] = useState(false);
  const [isMcqCompletionPopupOpen, setIsMcqCompletionPopupOpen] =
    useState(false);
  const [isShowAnswersClicked, setisShowAnswersClicked] = useState(false);

  const mcqCompletionPopupContent =
    "You have successfully completed the Mcq. Please wait a few minutes the Adaptive Learning section will appear shortly for you to attempt the exam";

  // (pathnames?.length === 7 && layerscount?.has_3_layers) ||
  // (pathnames?.length === 6 && !layerscount?.has_3_layers)
  //   ? "layer3"
  //   : (pathnames?.length === 6 && !layerscount?.has_3_layers) ||
  //     (pathnames?.length === 5 && layerscount?.has_3_layers)
  //   ? "layer2"
  //   : (pathnames?.length === 5 && !layerscount?.has_3_layers) ||
  //     (pathnames?.length === 4 && layerscount?.has_3_layers)
  //   ? "layer1"
  //   : "";

  const [selectiondata, setselectiondata] = useState([]);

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

  // const selectiondata = [
  //   {
  //     icon: "/assests/svg/topicsIcon.svg",
  //     iconSelect: "/assests/svg/topicsIconSelect.svg",
  //     name: "Topics",
  //     sections: pagesData.filter(
  //       (val) => val?.name == "Topics" && val?.child_pages?.length > 0
  //     ),
  //   },
  //   {
  //     icon: "/assests/svg/topicsIcon.svg",
  //     iconSelect: "/assests/svg/topicsIconSelect.svg",
  //     name: "Lesson Notes",
  //     sections: pagesData.filter(
  //       (val) => val?.name == "Lesson Notes" && val?.child_pages?.length > 0
  //     ),
  //   },
  //   {
  //     icon: "/assests/svg/mcqIcon.svg",
  //     iconSelect: "/assests/svg/mcqIconSelect.svg",
  //     name: "MCQ",
  //     sections: pagesData.filter(
  //       (val) => val?.name == "MCQ" && val?.child_pages?.length > 0
  //     ),
  //   },
  //   {
  //     icon: "/assests/svg/longQnsIcon.svg",
  //     iconSelect: "/assests/svg/longQnsIconSelect.svg",
  //     name: "Long Questions",
  //     sections: pagesData.filter(
  //       (val) => val?.name == "Long Questions" && val?.child_pages?.length > 0
  //     ),
  //   },
  //   {
  //     icon: "/assests/svg/shortNotesIcon.svg",
  //     iconSelect: "/assests/svg/shortNotesIconSelect.svg",
  //     name: "Short Notes",
  //     sections: pagesData.filter(
  //       (val) => val?.name == "Short Notes" && val?.child_pages?.length > 0
  //     ),
  //   },
  //   {
  //     name: "Pulse",
  //     icon: "/assests/svg/pulseIcon.svg",
  //     iconSelect: "/assests/svg/pulseIconSelect.svg",
  //     sections: pagesData.filter(
  //       (val) => val?.name == "Pulse" && val?.child_pages?.length > 0
  //     ),
  //   },

  //   {
  //     name: "Image Search",
  //     icon: "/assests/svg/pulseIcon.svg",
  //     iconSelect: "/assests/svg/pulseIconSelect.svg",
  //     sections: pagesData.filter(
  //       (val) => val?.name == "Image Search" && val?.child_pages?.length > 0
  //     ),
  //   },
  //   {
  //     name: "Video Search",
  //     icon: "/assests/svg/pulseIcon.svg",
  //     iconSelect: "/assests/svg/pulseIconSelect.svg",
  //     sections: pagesData.filter(
  //       (val) => val?.name == "Video Search" && val?.child_pages?.length > 0
  //     ),
  //   },
  //   {
  //     name: "Test Series",
  //     icon: "/assests/svg/pulseIcon.svg",
  //     iconSelect: "/assests/svg/pulseIconSelect.svg",
  //     sections: pagesData.filter(
  //       (val) => val?.name == "Test Series" && val?.child_pages?.length > 0
  //     ),
  //   },
  //   {
  //     name: "Conversational Analysis Fill Ups",
  //     icon: "/assests/svg/pulseIcon.svg",
  //     iconSelect: "/assests/svg/pulseIconSelect.svg",
  //     sections: pagesData.filter(
  //       (val) =>
  //         val?.name == "Conversational Analysis Fill Ups" &&
  //         val?.child_pages?.length > 0
  //     ),
  //   },
  //   {
  //     name: "Conversational Analysis",
  //     icon: "/assests/svg/pulseIcon.svg",
  //     iconSelect: "/assests/svg/pulseIconSelect.svg",
  //     sections: pagesData.filter(
  //       (val) =>
  //         val?.name == "Conversational Analysis" && val?.child_pages?.length > 0
  //     ),
  //   },
  //   {
  //     name: "Conversational Analysis MCQ",
  //     icon: "/assests/svg/pulseIcon.svg",
  //     iconSelect: "/assests/svg/pulseIconSelect.svg",
  //     sections: pagesData.filter(
  //       (val) =>
  //         val?.name == "Conversational Analysis MCQ" &&
  //         val?.child_pages?.length > 0
  //     ),
  //   },
  // ];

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
        comButClicked > 0
          ? pageListData[comButClicked - 1]?.child_pages?.length > 0
            ? pageListData[comButClicked - 1]?.child_pages[shortNotesValue]?.id
            : pageListData[comButClicked - 1]?.id
          : pageListData[comButClicked]?.child_pages?.length > 0
          ? pageListData[comButClicked]?.child_pages[shortNotesValue]?.id
          : pageListData[comButClicked]?.id,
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

  const componentCompletion = async () => {
    try {
      await componentCompletionApi(
        pathnames[pathnames?.length - 1],
        currentlayer,
        selectionData[comButClicked]?.id,
        token
      );
      getCompletionStatus();
    } catch (error) {
      console.error(error);
    }
  };
  const newSelectionData = (pagesData) => {
    const selectiondata = [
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
        name: "Long Questions",
        sections: pagesData.filter(
          (val) => val?.name == "Long Questions" && val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter((val) => val?.name == "Long Questions"),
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
        name: "Pulses",
        icon: "/assests/svg/pulseIcon.svg",
        iconSelect: "/assests/svg/pulseIconSelect.svg",
        sections: pagesData.filter(
          (val) => val?.name == "Pulses" && val?.child_pages?.length > 0
        ),
        sequence: pagesData.filter((val) => val?.name == "Pulses"),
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
        sequence: pagesData.filter((val) => val?.name == "Video Search"),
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

    const sortedData = [...newDataArray].sort(
      (a, b) => Number(a.sequence[0].sequence) - Number(b.sequence[0].sequence)
    );

    return sortedData;
  };

  const getCompletionStatus = async () => {
    if (isTokenValid(token)) {
      try {
        const res = await getComponentCompletionStatusData(
          has_3_layers,
          pathnames[pathnames?.length - 1],
          currentlayer,
          token
        );
        const data = await res.json();
        const finalData = Array.isArray(data) ? data[0] : data;

        setcomponentCompletionCount(finalData?.completed);
        const sortedData = [...finalData?.data]?.sort(
          (a, b) => Number(a.sequence) - Number(b.sequence)
        );
        sortedData &&
          setcomponentCompletionStatus([{ page: "topic" }, ...sortedData]);
      } catch (error) {
        console.log(error);
      }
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

  const onTimeMcqcompletionStatus = async () => {
    try {
      const res = await getOnTimeMcqCompletionStatus(
        pathnames[pathnames?.length - 1],
        currentlayer,
        token
      );
      const data = await res.json();

      data?.scored_marks &&
        data?.total_marks &&
        setonTimeMcqTotalMarks({
          scored_marks: data?.scored_marks,
          total_marks: data?.total_marks,
        });
      setisOnTimeValidationCompleted(data && data?.completed);
    } catch (error) {
      console.log(error);
    }
  };

  const onTimeMcqCompletionFunc = async (marks) => {
    const data = {
      [currentlayer]: pathnames[pathnames?.length - 1],
      completed: true,
      total_marks: onTimeMcqsData?.length,
      scored_marks: marks,
    };

    try {
      await onTimeMcqCompletion(data, mcqId[0]?.id, token);
      onTimeMcqcompletionStatus();
    } catch (error) {
      console.log(error);
    }
  };
  const validateMcq = () => {
    let mark = 0;
    const validationArray = onTimeMcqsData?.map((val, key) => {
      if (mcqSelectedOptions[`${key}`] == val?.answer) {
        // setonTimeMcqTotalMarks((prev) => prev + 1);
        mark = mark + 1;
      }
      return key;
    });

    onTimeMcqCompletionFunc(mark);

    // return true;
  };

  // useEffect(() => {
  //   newSelectionData();
  // }, [pagesData]);

  useEffect(() => {
    pathnames?.length >= 4 && getCompletionStatus();
  }, []);
  // useEffect(() => {
  //   componentCompletedNames();
  // }, [componentCompletionStatus]);
  useEffect(() => {
    componentPageType === "mcq" && onTimeMcqcompletionStatus();
    getComponentsPermissionsData();
    getIP();
  }, []);

  const getPagesData = async (course, currentlayer) => {
    try {
      let courseKey = course ? course : pathnames[2];
      let key = pathnames[pathnames.length - 1];
      // console.log(key);

      let data = [];
      if (currentlayer != "subject") {
        const res = await getPagesList(courseKey, currentlayer, key, token);
        data = await res.json();
      } else {
        let key = pathnames[pathnames.length - 1];
        const res = await getSubjectList(courseKey, key, token);
        data = await res.json();
      }

      const sortedData = [...data].sort(
        (a, b) => Number(a.sequence) - Number(b.sequence)
      );

      setpageListData(sortedData);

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

      const static_data = [
        {
          icon: "/assests/svg/topicsIcon.svg",
          iconSelect: "/assests/svg/topicsIconSelect.svg",
          name: "Topics",
          sections: pagesData.filter(
            (val) => val?.name == "Topics" && val?.child_pages?.length > 0
          ),
          types: "topic",
        },
      ];

      const pagesDatawithStatic = [...static_data, ...sortedData];

      setpagesData(pagesDatawithStatic);

      const selectData = newSelectionData(data);

      const selectDatawithStatic = [...static_data, ...selectData];
      setnewselectionData(selectDatawithStatic);
    } catch (error) {
      console.log(error);
    }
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

  useEffect(() => {
    getPagesData(course, currentlayer);
    const loginCoin = localStorage.getItem("loginCoin");
    !loginCoin && manageCoinsDuringLogin();
  }, []);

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
  //   const newSequence = parseInt(sequence) + 1;
  //   if (newSequence) {
  //     setComButClicked(newSequence);
  //   }
  // }, []);

  return (
    <>
      <FullScreen handle={handle}>
        <div className="subject-left-container" ref={fullScreenRef}>
          <SecondHeader
            currentlayer={currentlayer}
            setIsGrid={setIsGrid}
            isGrid={isGrid}
            isCollapse={isCollapse}
            layerscount={layerscount}
            setisComponentIconClicked={setisComponentIconClicked}
            comselectval={comselectval}
            setcomselectval={setcomselectval}
            comButClicked={comButClicked}
            setComButClicked={setComButClicked}
            selectionData={newselectionData}
            componentCompletion={componentCompletion}
            setonTimeMcqsExpand={setonTimeMcqsExpand}
            handle={handle}
            pageListData={pageListData}
            fullScreenRef={fullScreenRef}
            getCompletionStatus={getCompletionStatus}
            pageId={
              comButClicked > 0
                ? pageListData[comButClicked - 1]?.child_pages?.length > 0
                  ? pageListData[comButClicked - 1]?.child_pages[
                      shortNotesValue
                    ]?.id
                  : pageListData[comButClicked - 1]?.id
                : pageListData[comButClicked]?.child_pages?.length > 0
                ? pageListData[comButClicked]?.child_pages[shortNotesValue]?.id
                : pageListData[comButClicked]?.id
            }
            pageType={
              // comButClicked > 0
              //   ? pageListData[comButClicked - 1]?.child_pages?.length > 0
              //     ? pageListData[comButClicked - 1]?.child_pages[
              //         shortNotesValue
              //       ]?.types
              //     : pageListData[comButClicked - 1]?.types
              //   : pageListData[comButClicked]?.child_pages?.length > 0
              //   ? pageListData[comButClicked]?.child_pages[shortNotesValue]
              //       ?.types
              //   : pageListData[comButClicked]?.types
              comButClicked > 0
                ? pageListData[comButClicked - 1]?.types
                : "topic"
            }
            has_3_layers={has_3_layers}
            shortNotesValue={shortNotesValue}
            setshortNotesValue={setshortNotesValue}
            pagesData={pagesData}
            setcomponentPageType={setcomponentPageType}
            setmcqSelectedOptions={setmcqSelectedOptions}
            componentsPermissionData={componentsPermissionData}
          />
        </div>

        <div className="subject-tablet-tools">
          <button type="button" aria-expanded={tabletSidebarOpen} aria-controls="subject-tablet-content" onClick={() => setTabletSidebarOpen((open) => !open)}>
            {tabletSidebarOpen ? "Hide topics & exams" : "Show topics & exams"}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={tabletSidebarOpen ? "m9 6 6 6-6 6" : "m15 6-6 6 6 6"} /></svg>
          </button>
        </div>
        <div id="subject-tablet-content" className={`subject-right-container d-flex gap-8 ${tabletSidebarOpen ? "tablet-sidebar-open" : "tablet-sidebar-closed"}`}>
          {/* {shortNotesData?.short_notes?.length > 0 ? (
          <ShortNotes
            shortNotesData={shortNotesData}
            shortNotesValue={shortNotesValue}
          />
        ) : (
          <VerticalCards
          
          />
        )} */}
          {/* <ComponentsContainer
          switchdata={{
            shortNotesValue: shortNotesValue,
            data: data,
            isCollapse: isCollapse,
            isGrid: isGrid,
            componentSel: componentSel,
          }}
          comselectval={comselectval}
          currentlayer={currentlayer}
          pulseId={pulseId}
          shortnotesId={shortnotesId}
          mcqId={mcqId}
          longQuestionId={longQuestionId}
          getVideosId={getVideosId}
          getImagesId={getImagesId}
          setonTimeMcqsData={setonTimeMcqsData}
          onTimeMcqsClicked={onTimeMcqsClicked}
          setmcqSelectedOptions={setmcqSelectedOptions}
          mcqSelectedOptions={mcqSelectedOptions}
          onTimeMcqTotalMarks={onTimeMcqTotalMarks}
          isOnTimeValidationCompleted={isOnTimeValidationCompleted}
        /> */}
          <MainPageRenderer
            examActionsRef={setExamActionsTarget}
            layerscount={layerscount}
            pagesData={pagesData}
            comselectval={comselectval}
            comButClicked={comButClicked}
            shortNotesValue={shortNotesValue}
            currentlayer={currentlayer}
            data={data}
            isCollapse={isCollapse}
            filteredselectionData={newselectionData}
            isGrid={isGrid}
            componentSel={componentSel}
            isLessonNotespage={false}
            onTimeMcqCompletionData={onTimeMcqCompletionData}
            setonTimeMcqCompletionData={setonTimeMcqCompletionData}
            onTimeMcqsClicked={onTimeMcqsClicked}
            setmcqSelectedOptions={setmcqSelectedOptions}
            setonTimeMcqsData={setonTimeMcqsData}
            isOnTimeValidationCompleted={isOnTimeValidationCompleted}
            onTimeMcqTotalMarks={onTimeMcqTotalMarks}
            setonTimeMcqTotalMarks={setonTimeMcqTotalMarks}
            settimeSpendForEachMcq={settimeSpendForEachMcq}
            timeSpendForEachMcq={timeSpendForEachMcq}
            chatData={chatData}
            isChatLoading={isChatLoading}
            mcqSelectedOptions={mcqSelectedOptions}
            setisOnTimeValidationCompleted={setisOnTimeValidationCompleted}
            studymode={studymode}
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
            componentCompletionCount={componentCompletionCount}
            componentsPermissionData={componentsPermissionData}
            setisMcqRetake={setisMcqRetake}
            isMcqRetake={isMcqRetake}
            setdeepDiveSummarizeData={setdeepDiveSummarizeData}
            deepDiveSummarizeType={deepDiveSummarizeType}
            setisDeepDiveHasAccess={setisDeepDiveHasAccess}
            setisSummarizeHasAccess={setisSummarizeHasAccess}
            setchatData={setchatData}
            getCompletionStatus={getCompletionStatus}
            setchatValue={setchatValue}
            chatWithMedsy={chatWithMedsy}
            chatValue={chatValue}
            setdeepDiveSummarizeType={setdeepDiveSummarizeType}
            deepDiveSummarizeData={deepDiveSummarizeData}
            isDeepDiveHasAccess={isDeepDiveHasAccess}
            isSummarizeHasAccess={isSummarizeHasAccess}
            pageType={
              comButClicked > 0
                ? pageListData[comButClicked - 1]?.child_pages?.length > 0
                  ? pageListData[comButClicked - 1]?.child_pages[
                      shortNotesValue
                    ]?.types
                  : pageListData[comButClicked - 1]?.types
                : pageListData[comButClicked]?.child_pages?.length > 0
                ? pageListData[comButClicked]?.child_pages[shortNotesValue]
                    ?.types
                : pageListData[comButClicked]?.types
            }
            isTestCardClicked={isTestCardClicked}
            setisTestCardClicked={setisTestCardClicked}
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
            setShowAnswer={setShowAnswer}
            showAnswer={showAnswer}
            fullScreenRef={fullScreenRef}
            isAdaptiveSubmitted={isAdaptiveSubmitted}
            isLoading={isLoading}
            relatedVideosData={relatedVideosData}
            setPageContentId={setPageContentId}
            setisShowAnswersClicked={setisShowAnswersClicked}
            isShowAnswersClicked={isShowAnswersClicked}
            setComButClicked={setComButClicked}
          />
          <ComponentSelection
            comselectval={comselectval}
            setshortNotesValue={setshortNotesValue}
            setIsCollapse={setIsCollapse}
            isCollapse={isCollapse}
            filteredselectionData={pagesData}
            selectionData={selectionData}
            setshortNotesData={setshortNotesData}
            setcomselectval={setcomselectval}
            shortNotesValue={shortNotesValue}
            comButClicked={comButClicked}
            setComButClicked={setComButClicked}
            isComponentIconClicked={isComponentIconClicked}
            setisComponentIconClicked={setisComponentIconClicked}
            setpulseId={setpulseId}
            setshortnotesId={setshortnotesId}
            setlongQuestionId={setlongQuestionId}
            setmcqId={setmcqId}
            setgetImagesId={setgetImagesId}
            setgetVideosId={setgetVideosId}
            currentlayer={currentlayer}
            setonTimeMcqsData={setonTimeMcqsData}
            // componentcompletedNames={componentcompletedNames}
            componentCompletionStatus={componentCompletionStatus}
            onTimeMcqsData={onTimeMcqsData}
            setonTimeMcqsClicked={setonTimeMcqsClicked}
            setonTimeMcqsExpand={setonTimeMcqsExpand}
            onTimeMcqsExpand={onTimeMcqsExpand}
            setcolor={setmcqColor}
            color={mcqColor}
            mcqSelectedOptions={mcqSelectedOptions}
            setmcqSelectedOptions={setmcqSelectedOptions}
            validateMcq={validateMcq}
            isOnTimeValidationCompleted={isOnTimeValidationCompleted}
            setisOnTimeValidationCompleted={setisOnTimeValidationCompleted}
            studymode={studymode}
            testSeriesData={testSeriesData}
            settestSeriesExpand={settestSeriesExpand}
            testSeriesExpand={testSeriesExpand}
            settestSeriesListColor={settestSeriesListColor}
            testSeriesListColor={testSeriesListColor}
            testSeriesCompletionData={testSeriesCompletionData}
            settestSeriesClicked={settestSeriesClicked}
            setstudymode={setstudymode}
            isMcqRetake={isMcqRetake}
            setisMcqRetake={setisMcqRetake}
            isTestCardClicked={isTestCardClicked}
            setResult={setResult}
            setexamMcqPercentage={setexamMcqPercentage}
            componentPageType={componentPageType}
            setcomponentPageType={setcomponentPageType}
            result={result}
            setShowAnswer={setShowAnswer}
            showAnswer={showAnswer}
            // setIsAdaptiveLearningAvailable={setIsAdaptiveLearningAvailable}
            isExamMcqCompleted={isExamMcqCompleted}
            pageId={pageId}
            currentPageType={currentPageType}
            isShowAnswersClicked={isShowAnswersClicked}
            fullScreenRef={fullScreenRef}
            componentsPermissionData={componentsPermissionData}
          />
        </div>

        {/* {pagesData[comButClicked]?.types == "content" && (
          <Chat
            setchatValue={setchatValue}
            chatWithMedsy={chatWithMedsy}
            chatValue={chatValue}
            componentsPermissionData={componentsPermissionData}
            deepDiveSummarizeType={deepDiveSummarizeType}
            deepDiveSummarizeData={deepDiveSummarizeData}
            isChatLoading={isChatLoading}
            setdeepDiveSummarizeType={setdeepDiveSummarizeType}
            currentlayer={currentlayer}
            isDeepDiveHasAccess={isDeepDiveHasAccess}
            isSummarizeHasAccess={isSummarizeHasAccess}
          />
        )} */}

        {(isMcqRetake
          ? true
          : pagesData[comButClicked]?.types == "mcq" &&
            (onTimeMcqCompletionData?.length == 0 || !isExamMcqCompleted)) &&
          onTimeMcqsData?.length > 0 && (
            <McqPrevNext
              setonTimeMcqsClicked={setonTimeMcqsClicked}
              onTimeMcqsClicked={onTimeMcqsClicked}
              setcolor={setmcqColor}
              onTimeMcqsData={onTimeMcqsData}
              mcqSelectedOptions={mcqSelectedOptions}
              validateMcq={validateMcq}
              onTimeMcqCompletionFunc={onTimeMcqCompletionFunc}
              settimeSpendForEachMcq={settimeSpendForEachMcq}
              timeSpendForEachMcq={timeSpendForEachMcq}
              onTimeMcqTotalMarks={onTimeMcqTotalMarks}
              currentlayer={currentlayer}
              pageId={pageId}
              setonTimeMcqCompletionData={setonTimeMcqCompletionData}
              isMcqRetake={isMcqRetake}
              setisMcqRetake={setisMcqRetake}
              isExamDescriptive={isExamDescriptive}
              result={result}
              getCompletionStatus={getCompletionStatus}
              setexamMcqPercentage={setexamMcqPercentage}
              componentPageType={componentPageType}
              showAnswer={showAnswer}
              setSaved={setSaved}
              setIsMcqCompletionPopupOpen={setIsMcqCompletionPopupOpen}
              isExamMcqCompleted={isExamMcqCompleted}
              setShowAnswer={setShowAnswer}
              setIsExamMcqCompleted={setIsExamMcqCompleted}
              // isAdaptiveLearningAvailable={isAdaptiveLearningAvailable}
              // setIsAdaptiveLearningAvailable={setIsAdaptiveLearningAvailable}
              fullScreenRef={fullScreenRef}
            />
          )}
        {(
          isMcqRetake
            ? true
            : pagesData[comButClicked]?.types == "exam" && !isExamMcqCompleted
        ) ? (
          <McqPrevNext
            inlineActionsTarget={examActionsTarget}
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
            componentPageType={pagesData[comButClicked]?.types || componentPageType}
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
            : currentPageType == "adaptive_learning_mcq" ||
              currentPageType === "active_recall_mcq") &&
          !isExamMcqCompleted && (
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
              // setIsAdaptiveLearningAvailable={setIsAdaptiveLearningAvailable}
              fullScreenRef={fullScreenRef}
            />
          )
        )}
      </FullScreen>

      {isSaved && (
        <SaveSuccessPopUp
          appearance={pagesData[comButClicked]?.types === "exam" ? "subject" : undefined}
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
    </>
  );
};

export default SubjectMain;

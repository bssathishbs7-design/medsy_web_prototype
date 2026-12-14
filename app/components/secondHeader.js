"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/secondHeader.scss";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import { Icons } from "../helper/common/allIconsData";
import saveNotesApi, {
  checkSavedNotesStatus,
} from "../helper/apicalls/common/saveNotes";
import prevNextApi from "../helper/apicalls/common/prevNext";
import {
  getComponentCompletion,
  getComponentCompletionAndTimeSpend,
  // getComponentCompletionStatus
} from "../helper/apicalls/common/componentCompletion";
import plusIcon from "../../public/assests/svg/plusIcon.svg";
import getBreadCrumpsDataApi from "../helper/apicalls/components/breadcrumps";

const NotesPopUp = dynamic(() => import("./notesPopUp"), { ssr: false });
const OptionsDrawer = dynamic(() => import("./optionsDrawer"), { ssr: false });
const SaveSuccessPopUp = dynamic(() => import("./saveSuccessPopUp"), {
  ssr: false,
});
const LoginIndicationPopUp = dynamic(() => import("./loginIndicationPopUp"), {
  ssr: false,
});
const LearnAccordion = dynamic(() => import("../components/learnAccordion"), {
  ssr: false,
});
const McqHeader = dynamic(() => import("./mcqHeader"), { ssr: false });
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
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

import medsyLogo from "../../public/assests/svg/newNavHeaderImage.svg";
import ComponentSelectionIcon from "../../public/assests/svg/componentSelection.svg";
import PageSelectionIcon from "../../public/assests/svg/pageSelection.svg";
import closeIcon from "../../public/assests/svg/closeIcon.svg";
import tickIcon from "../../public/assests/svg/tick.svg";
import studyTimeApi, {
  studyTimeSpentApi,
} from "../helper/apicalls/common/studyTime";
import { isTokenValid } from "../commonFunction/commonFunction";
import getLayersCount from "../helper/apicalls/common/layersCount";
import SubscriptionPopup from "./subscriptionPopup";

const SecondHeader = ({
  setIsGrid,
  isGrid,
  isCollapse,
  layerscount,
  currentlayer,
  handle,
  lessonNotedId,
  comButClicked,
  setComButClicked,
  setisComponentIconClicked,
  setcomselectval,
  selectionData,
  selectionDataWithId,
  isLessonNotesPage,
  componentCompletion,
  setonTimeMcqsExpand,
  pageId,
  fullScreenRef,
  pageType,
  comselectval,
  pagesData,
  pageListData,
  has_3_layers,
  getCompletionStatus,
  shortNotesValue,
  setshortNotesValue,
  setcomponentPageType,
  setmcqSelectedOptions,
  componentsPermissionData,
}) => {
  const token = Cookies.get("token");
  const course = Cookies.get("course");
  const currentElem = useRef();
  const path = usePathname();
  const pathnames = path.split("/").filter((item) => item != "");

  const courseKey = pathnames[2] ? pathnames[2] : course ? course : null;
  const isHaveExamPermission = componentsPermissionData?.some(
    (val) => val?.name == "Exam"
  );

  const isHaveMcqPermission = componentsPermissionData?.some(
    (val) => val?.name == "Mcq"
  );
  const [openOptions, setOpenOptions] = useState(false);
  const [open, setOpen] = useState(false);
  const [openSuccessPopup, setopenSuccessPopup] = useState(false);
  const [data, setData] = useState("");
  const [currentnames, setCurrentNames] = useState("");
  const [prevNextData, setprevNextData] = useState({});
  const [isPrevNull, setisPrevNull] = useState(false);
  const [isNextNull, setisNextNull] = useState(false);
  const [savedNotesStatus, setsavedNotesStatus] = useState([]);
  const [selectedValue, setselectedValue] = useState("");
  const [expanded, setExpanded] = useState(false);
  const accordionRef = useRef(null);
  const intervalRef = useRef(null);
  const hasCalledOnce = useRef(false);
  const componentSelectionRef = useRef(null);
  const [currentNames, setcurrentNames] = useState([]);
  const [breadcrumpdata, setbreadcrumpdata] = useState([]);
  const [breaddata, setbreaddata] = useState([]);
  const [breadLinks, setbreadLinks] = useState([]);
  const [currentLinks, setcurrentLinks] = useState([]);
  const [courseName, setCourseName] = useState("");
  const [isThreeLayers, setisThreeLayers] = useState(false);
  const institution =
    typeof window != "undefined" && localStorage?.getItem("institution");
  const icons = Icons();
  const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
    useState(false);
  const [subscriptionOpen, setsubscriptionOpen] = useState(false);

  const router = useRouter();

  const handleOpen = () => {
    if (!token) {
      setOpenLoginIndicationPopup(true);
      return;
    }
    setOpen((prev) => !prev);
  };

  const getBreadCrumpsData = async (course, token) => {
    try {
      if (course?.length > 0) {
        const res = await getBreadCrumpsDataApi(course, token);
        const data = await res.json();
        setbreadcrumpdata(data && data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (path.includes("/learn")) {
      if (pathnames[2] !== courseKey) {
        getBreadCrumpsData(pathnames[2], token);
      } else {
        getBreadCrumpsData(courseKey, token);
      }
    }
  }, [courseKey, pathnames[2]]);

  useEffect(() => {
    if (courseName) return;

    const interval = setInterval(() => {
      const name = window.localStorage.getItem("courseName");

      if (name) {
        setCourseName(name);
        clearInterval(interval);
      }
    }, 300);

    return () => clearInterval(interval);
  }, [courseName]);

  const layerscountFunc = async () => {
    try {
      if (pathnames[3]) {
        const res = await getLayersCount(pathnames[3], token);
        const data = await res.json();
        setisThreeLayers(data && data?.has_3_layers);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const extractData = () => {
    let extractedBreadcrumps = [];
    let links = [];
    let currentlinks = [];
    let currentpaths = [];

    let basepath = `/${institution}/learn/${course ? course : pathnames[2]}`;
    currentlinks.push(basepath);

    if (breadcrumpdata?.length) {
      if (pathnames[2]) {
        const yearData = breadcrumpdata[0]?.year;
        const newyearData = breadcrumpdata[0]?.year;

        if (newyearData) extractedBreadcrumps?.push(newyearData);

        let yearlinks = [];
        newyearData?.forEach((val) => {
          yearlinks?.push(`${basepath}/${Object?.keys(val)}`);
        });

        if (yearData) {
          const decodedPath = decodeURIComponent(pathnames[2]);

          const matchedYearObject = yearData?.find(
            (val) => Object?.keys(val)[0] === decodedPath
          );

          if (matchedYearObject) {
            currentpaths?.push(Object?.values(matchedYearObject)[0]);
          }
        }

        basepath += "/" + pathnames[2];
        currentlinks.push(basepath);

        links.push(yearlinks);
      }

      if (pathnames[3]) {
        const decodedPath2 = decodeURIComponent(pathnames[2]);
        const decodedPath3 = decodeURIComponent(pathnames[3]);

        const subjectData = breadcrumpdata[1]?.subject.find((obj) =>
          Object?.keys(obj).includes(decodedPath2)
        );

        const newsubjectData =
          subjectData && Object?.values(subjectData)?.flat(Infinity);
        if (subjectData) {
          if (newsubjectData)
            extractedBreadcrumps?.push(Object?.values(newsubjectData));

          let subjectlinks = [];

          newsubjectData?.forEach((val) => {
            const key = Object?.keys(val)[0];
            subjectlinks.push(`${basepath}/${key}`);
          });
          const foundValue = newsubjectData.find(
            (val) => Object?.keys(val)[0] === decodedPath3
          );

          if (foundValue) {
            currentpaths?.push(Object?.values(foundValue)[0]);
          }

          links.push(subjectlinks);
        }

        basepath += "/" + pathnames[3];
        currentlinks.push(basepath);
      }

      if (pathnames[4]) {
        const decodedPath3 = decodeURIComponent(pathnames[3]);
        const decodedPath4 = decodeURIComponent(pathnames[4]);

        if (isThreeLayers) {
          const layer1Data = breadcrumpdata[2]?.layer1.find((obj) =>
            Object?.keys(obj).includes(decodedPath3)
          );

          const newlayerData = layer1Data && Object?.values(layer1Data).flat();

          if (layer1Data) {
            if (newlayerData)
              extractedBreadcrumps?.push(Object?.values(newlayerData));

            let layer1links = [];
            newlayerData?.forEach((val) => {
              const key = Object?.keys(val)[0];
              layer1links.push(`${basepath}/${key}`);
            });

            const foundValue = newlayerData?.find(
              (val) => Object?.keys(val)[0] === decodedPath4
            );

            if (foundValue) currentpaths?.push(Object?.values(foundValue)[0]);

            links.push(layer1links);
          }

          basepath += "/" + pathnames[4];
          currentlinks.push(basepath);
        } else {
          const layer2Data = breadcrumpdata[3]?.layer2.find((obj) =>
            Object?.keys(obj).includes(decodedPath3)
          );

          const newlayer2Data = layer2Data && Object?.values(layer2Data).flat();

          if (newlayer2Data)
            extractedBreadcrumps?.push(Object?.values(newlayer2Data));

          let layer2links = [];
          newlayer2Data?.forEach((val) => {
            const key = Object?.keys(val)[0];
            layer2links.push(`${basepath}/${key}`);
          });

          const foundValue = newlayer2Data?.find(
            (val) => Object?.keys(val)[0] === decodedPath4
          );

          if (foundValue) currentpaths?.push(Object?.values(foundValue)[0]);

          links.push(layer2links);
          basepath += "/" + pathnames[4];
          currentlinks.push(basepath);
        }
      }

      if (pathnames[5]) {
        const decodedPath4 = decodeURIComponent(pathnames[4]);
        const decodedPath5 = decodeURIComponent(pathnames[5]);

        if (isThreeLayers) {
          const layer2Data = breadcrumpdata[3]?.layer2.find((obj) =>
            Object.keys(obj).includes(decodedPath4)
          );

          const newlayer2Data = layer2Data && Object?.values(layer2Data).flat();

          if (newlayer2Data) {
            extractedBreadcrumps?.push(Object?.values(newlayer2Data));

            let layer2links = [];
            newlayer2Data.forEach((val) => {
              const key = Object?.keys(val)[0];
              layer2links.push(`${basepath}/${key}`);
            });

            const foundValue = newlayer2Data.find(
              (val) => Object?.keys(val)[0] === decodedPath5
            );

            if (foundValue) currentpaths?.push(Object?.values(foundValue)[0]);

            links.push(layer2links);
          }

          basepath += "/" + pathnames[5];
          currentlinks.push(basepath);
        } else {
          const layer3Data = breadcrumpdata[4]?.layer3.find((obj) =>
            Object?.keys(obj).includes(decodedPath4)
          );

          const newlayer3Data = layer3Data && Object?.values(layer3Data).flat();

          if (newlayer3Data) {
            extractedBreadcrumps?.push(Object?.values(newlayer3Data));

            let layer3links = [];
            newlayer3Data.forEach((val) => {
              const key = Object?.keys(val)[0];
              layer3links.push(`${basepath}/${key}`);
            });

            const foundValue = newlayer3Data.find(
              (val) => Object?.keys(val)[0] === decodedPath5
            );

            if (foundValue) currentpaths?.push(Object?.values(foundValue)[0]);

            links.push(layer3links);
          }

          basepath += "/" + pathnames[5];
          currentlinks.push(basepath);
        }
      }

      if (pathnames[6]) {
        const decodedPath5 = decodeURIComponent(pathnames[5]);
        const decodedPath6 = decodeURIComponent(pathnames[6]);

        const layer3Data = breadcrumpdata[4]?.layer3.find((obj) =>
          Object?.keys(obj).includes(decodedPath5)
        );

        const newlayer3Data = layer3Data && Object?.values(layer3Data).flat();

        if (newlayer3Data) {
          extractedBreadcrumps?.push(Object?.values(newlayer3Data));

          let layer3links = [];
          newlayer3Data.forEach((val) => {
            const key = Object?.keys(val)[0];
            layer3links.push(`${basepath}/${key}`);
          });

          const foundValue = newlayer3Data.find(
            (val) => Object?.keys(val)[0] === decodedPath6
          );

          foundValue && currentpaths?.push(Object?.values(foundValue)[0]);

          links.push(layer3links);
        }

        basepath += "/" + pathnames[6];
        currentlinks.push(basepath);
      }
    }

    setbreaddata(extractedBreadcrumps);
    setbreadLinks(links);
    setcurrentLinks(currentlinks);
    setcurrentNames(currentpaths);
    localStorage.setItem("currentnames", JSON.stringify(currentpaths));
  };

  useEffect(() => {
    extractData();
  }, [path, isThreeLayers, breadcrumpdata]);

  useEffect(() => {
    pathnames[0] == "learn" && layerscountFunc();
  }, [path]);

  useEffect(() => {
    const subjectKey = pathnames[4];
    if (isTokenValid(token) && token && hasCalledOnce.current === false) {
      subjectKey && studyTimeSpentApi(subjectKey, token);
      studyTimeApi(token);
      hasCalledOnce.current = true;
    }

    const studytimefunc = setInterval(() => {
      if (isTokenValid(token) && token && hasCalledOnce.current === true) {
        const time = 2;
        subjectKey && studyTimeSpentApi(subjectKey, token, time);
        studyTimeApi(token, time);
      }
    }, 120000);

    return () => {
      clearInterval(studytimefunc);
    };
  }, [token]);

  // const currentlayer =
  //   (pathnames?.length === 7 && layerscount?.has_3_layers) ||
  //   (pathnames?.length === 6 && !layerscount?.has_3_layers)
  //     ? "layer3"
  //     : (pathnames?.length === 6 && layerscount?.has_3_layers) ||
  //       (pathnames?.length === 5 && !layerscount?.has_3_layers)
  //     ? "layer2"
  //     : (pathnames?.length === 5 && layerscount?.has_3_layers) ||
  //       (pathnames?.length === 4 && !layerscount?.has_3_layers)
  //     ? "layer1"
  //     : "";

  const saveNotes = async (selectedvalue) => {
    if (!token) {
      setOpenLoginIndicationPopup(true);
      return;
    }

    if (isTokenValid(token)) {
      try {
        const decodedToken = jwtDecode(token);
        const currentTime = Date.now() / 1000;

        if (decodedToken.exp < currentTime) {
          Cookies.remove("token");
          router.push("/signIn");
          return;
        }
      } catch (error) {
        Cookies.remove("token");
        router.push("/signIn");
        return;
      }

      if (!Cookies.get("token")) Cookies.set("token", localtoken);
    }
    try {
      const data = {
        page: pageId,
        type: selectedvalue && selectedvalue?.replaceAll(" ", ""),
      };
      const res = await saveNotesApi(
        data,
        currentlayer,
        pathnames[pathnames?.length - 1],
        token,
        comButClicked
      );
      const resdata = await res.json();
      if (resdata && res.ok) {
        setopenSuccessPopup(true);
        setselectedValue(selectedvalue);
        setExpanded(false);
      }
      getSavedNotesStatus();
    } catch (error) {
      console.log(error);
    }
  };
  const getSavedNotesStatus = async () => {
    if (isTokenValid(token)) {
      try {
        const res = await checkSavedNotesStatus(
          pageId,
          currentlayer,
          pathnames[pathnames?.length - 1],
          token
        );
        const data = await res.json();
        setsavedNotesStatus(data);
      } catch (error) {
        console.log(error);
      }
    }
  };

  useEffect(() => {
    pageId && pageType === "content" && getSavedNotesStatus();
  }, [pageId]);

  const prevNextFunction = async () => {
    if (isTokenValid(token)) {
      try {
        const res = await prevNextApi(
          pathnames[2],
          pathnames[3],
          pathnames[4],
          pathnames[5],
          pathnames[6],
          pathnames[7],
          layerscount,
          has_3_layers,
          token
        );
        const data = await res.json();
        setprevNextData(data);
      } catch (error) {
        console.log(error);
      }
    }
  };

  // const handleNext = () => {
  //   const prevIndex = comButClicked;

  //   if (pageType === "content") {
  //     if (
  //       layerscount !== "layer3"
  //         ? comButClicked !== 0
  //         : comButClicked == prevIndex
  //     ) {
  //       handleComponentTimeSpentCompletion();
  //     }
  //   }

  //   prevNextFunction();

  //   if (
  //     prevNextData &&
  //     (prevNextData?.next !== null || prevNextData?.next !== "null") &&
  //     comButClicked == pagesData?.length - 1
  //   ) {
  //     router.push(
  //       `/${institution}/learn/${pathnames[2]}/${prevNextData?.nextpath}`
  //     );
  //     return;
  //   } else if (
  //     comButClicked == pagesData?.length - 2 &&
  //     prevNextData &&
  //     (prevNextData?.next == "null" || prevNextData?.next == null)
  //   ) {
  //     setisNextNull(true);
  //   }
  //   if (
  //     pagesData &&
  //     comButClicked &&
  //     pagesData[comButClicked]?.child_pages.length > 0
  //   ) {
  //     if (
  //       pagesData[comButClicked]?.child_pages.length - 1 !==
  //       shortNotesValue
  //     ) {
  //       setComButClicked((prev) => prev + 1);
  //       setshortNotesValue((prev) => prev + 1);
  //     } else {
  //       setComButClicked((prev) => prev + 1);
  //       setshortNotesValue(0);
  //     }
  //   } else {
  //     setComButClicked((prev) => prev + 1);
  //     setshortNotesValue(0);
  //   }
  //   setcomselectval(selectionData[prevIndex + 1]?.name);
  //   setonTimeMcqsExpand(selectionData[prevIndex + 1]?.name);

  //   console.log("test", prevIndex, pageListData[prevIndex + 1].types);
  //   if (
  //     pageListData?.length &&
  //     (pageListData[prevIndex + 1].types === "mcq" ||
  //       pageListData[prevIndex + 1].types === "test_series" ||
  //       pageListData[prevIndex + 1].types === "exam")
  //   ) {
  //     setcomselectval(pageListData[prevIndex]?.name);
  //     setonTimeMcqsExpand(pageListData[prevIndex]?.name);
  //     setcomponentPageType(pageListData[prevIndex + 1].types);
  //     setmcqSelectedOptions([]);
  //   }
  // };

  const handleNext = () => {
    const prevIndex = comButClicked;
    console.log("comButClicked", comButClicked, pageType);
    const currentParent = pagesData[comButClicked];
    const children = currentParent?.child_pages || [];
    const nextParentIndex = comButClicked + 1;
    const nextPageType = pageListData[nextParentIndex - 1]?.types;

    if (!isHaveMcqPermission && pageType === "mcq") {
      setsubscriptionOpen(true);
      return;
    }

    if (!isHaveExamPermission && pageType === "exam") {
      setsubscriptionOpen(true);
      return;
    }

    if (
      !isHaveMcqPermission &&
      comButClicked === 0 &&
      pageListData[nextParentIndex]?.types === "mcq"
    ) {
      setsubscriptionOpen(true);
      return;
    }

    if (
      !isHaveExamPermission &&
      comButClicked === 0 &&
      pageListData[nextParentIndex]?.types === "exam"
    ) {
      setsubscriptionOpen(true);
      return;
    }

    if (!isHaveMcqPermission && nextPageType === "mcq") {
      setsubscriptionOpen(true);
      return;
    }

    if (!isHaveExamPermission && nextPageType === "exam") {
      setsubscriptionOpen(true);
      return;
    }

    if (pageType === "content") {
      if (
        layerscount !== "layer3"
          ? comButClicked !== 0
          : comButClicked == prevIndex
      ) {
        handleComponentTimeSpentCompletion();
      }
    }

    if (children.length > 0 && shortNotesValue < children.length - 1) {
      setshortNotesValue((prev) => prev + 1);
      setcomselectval(children[shortNotesValue + 1]?.name);
      setonTimeMcqsExpand(children[shortNotesValue + 1]?.name);
      return;
    }

    const isLastStep = nextParentIndex >= pagesData.length;
    const nextParentChildren = pagesData[nextParentIndex]?.child_pages || [];

    if (!isLastStep) {
      setComButClicked(nextParentIndex);
      setshortNotesValue(0);

      if (nextParentChildren.length > 0) {
        setcomselectval(nextParentChildren[0]?.name);
        setonTimeMcqsExpand(nextParentChildren[0]?.name);
      } else {
        setcomselectval(pagesData[nextParentIndex]?.name);
        setonTimeMcqsExpand(pagesData[nextParentIndex]?.name);
      }

      if (nextPageType) {
        setcomponentPageType(nextPageType);
        if (["mcq", "test_series"].includes(nextPageType))
          setmcqSelectedOptions([]);
      }
      return;
    }

    if (prevNextData && prevNextData.next && prevNextData.next !== "null") {
      router.push(
        `/${institution}/learn/${pathnames[2]}/${prevNextData.nextpath}`
      );
      return;
    }

    setisNextNull(true);
  };

  const handlePrev = () => {
    const prevIndex = comButClicked;
    prevNextFunction();

    if (
      !isHaveMcqPermission &&
      pageListData[comButClicked - 1]?.types === "mcq"
    ) {
      setsubscriptionOpen(true);
      return;
    }

    if (
      !isHaveExamPermission &&
      pageListData[comButClicked - 1]?.types === "exam"
    ) {
      setsubscriptionOpen(true);
      return;
    }

    setisNextNull(false);
    setonTimeMcqsExpand(pageListData[prevIndex - 1]?.name);
    if (
      comButClicked == 0 &&
      prevNextData &&
      (prevNextData?.previous != "null" || prevNextData?.previous != null)
    ) {
      router.push(
        `/${institution}/learn/${pathnames[2]}/${prevNextData?.previouspath}`
      );
      return;
    } else if (
      comButClicked == 1 &&
      prevNextData &&
      (prevNextData?.previous == "null" || prevNextData?.previous == null)
    ) {
      setisPrevNull(true);
    }

    if (
      pagesData &&
      comButClicked &&
      pagesData[comButClicked]?.child_pages.length > 0
    ) {
      if (shortNotesValue === 0) {
        setComButClicked((prev) => prev - 1);
        setshortNotesValue(pagesData[comButClicked]?.child_pages.length - 1);
      } else {
        setshortNotesValue((prev) => prev - 1);
      }
    } else {
      setComButClicked((prev) => prev - 1);
      setshortNotesValue(pagesData[comButClicked - 1]?.child_pages?.length - 1);
    }

    if (
      pageListData[comButClicked - 1].types === "mcq" ||
      pageListData[comButClicked - 1].types === "exam" ||
      pageListData[comButClicked - 1].types === "test_series"
    ) {
      setmcqSelectedOptions([]);
      setcomponentPageType(pageListData[prevIndex - 1].types);
    }
    setcomselectval(pageListData[comButClicked - 2]?.name);
  };

  // useEffect(() => {
  //   if (typeof window !== "undefined" && window.innerWidth < 768) {
  //     const pageListElement = document.getElementsByClassName(
  //       "component-selection-mobile-view"
  //     )[0];
  //     const handleClickOutside = (event) => {
  //       if (
  //         componentSelectionRef.current &&
  //         !componentSelectionRef.current.contains(event.target) &&
  //         !pageListElement
  //       ) {
  //         // setTimeout(() => {
  //         setisComponentIconClicked(false);
  //         // }, 0);
  //       }
  //     };

  //     document.addEventListener("mousedown", handleClickOutside);
  //     return () => {
  //       document.removeEventListener("mousedown", handleClickOutside);
  //     };
  //   }
  // }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      const pageListElement = document.getElementsByClassName(
        "component-selection-mobile-view"
      );

      console.log("pageListElement", pageListElement);

      const handleClickOutside = (event) => {
        if (
          componentSelectionRef.current &&
          !componentSelectionRef.current.contains(event.target)
        ) {
          setTimeout(() => {
            setisComponentIconClicked(false);
          }, 100);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, []);

  useEffect(() => {
    prevNextData &&
      Object.values(prevNextData)?.length == 0 &&
      pathnames[4] &&
      prevNextFunction();
  }, []);

  useEffect(() => {
    if (
      comButClicked == 0 &&
      (prevNextData?.previous == null || prevNextData?.previous == "null")
    ) {
      setisPrevNull(true);
    } else {
      setisPrevNull(false);
    }
  }, [comButClicked, prevNextData]);

  useEffect(() => {
    if (
      (prevNextData?.next == null || prevNextData?.next == "null") &&
      comButClicked == pageListData?.length
    ) {
      setisNextNull(true);
    } else {
      setisNextNull(false);
    }
  }, [comButClicked, prevNextData]);

  useEffect(() => {
    // if (isLessonNotesPage) {
    // setisPrevNull(
    //   (prevNextData && prevNextData?.previous == "null") ||
    //     prevNextData?.previous == null
    //     ? true
    //     : false
    // );
    // setisNextNull(
    //   (prevNextData && prevNextData?.next == "null") ||
    //     prevNextData?.next == null
    //     ? true
    //     : false
    // );
    // }
    // setisPrevNull(
    //   comButClicked === 0 && prevNextData?.previous == null ? true : false
    // );
    // else {
    //   if (comButClicked == 0) {
    //     setisPrevNull(true);
    //   }
    // }
  }, [prevNextData]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const currentNames = localStorage.getItem("currentnames");

      if (currentNames) {
        setCurrentNames(JSON?.parse(currentNames));
      }
    }
  }, [typeof window !== "undefined" && localStorage.getItem("currentnames")]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        accordionRef.current &&
        !accordionRef.current.contains(event.target)
      ) {
        setExpanded(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleComponentTimeSpentCompletion = async () => {
    const layerKey =
      currentlayer === "layer3"
        ? "layer3_page"
        : currentlayer === "layer2"
        ? "layer2_page"
        : currentlayer === "layer1"
        ? "layer1_page"
        : "subject_page";
    let data = {
      [currentlayer]: pathnames[pathnames?.length - 1],
      [layerKey]: pageId,
      types: pageType,
      completed: true,
      time: 0,
    };

    if (
      pagesData &&
      comButClicked &&
      pagesData[comButClicked]?.child_pages.length > 0
    ) {
      data.child = true;
      data.parent_page = pagesData[comButClicked].id;
    }

    try {
      const res = await getComponentCompletion(currentlayer, token, data);
    } catch (error) {
      console.log(error);
    } finally {
      getCompletionStatus();
    }
  };

  const handleComponentTimeSpentCreate = async () => {
    const layerKey =
      currentlayer === "layer3"
        ? "layer3_page"
        : currentlayer === "layer2"
        ? "layer2_page"
        : currentlayer === "layer1"
        ? "layer1_page"
        : "subject_page";

    const data = {
      [currentlayer]: pathnames[pathnames?.length - 1],
      [layerKey]: pageId,
      types: pageType,
      time: 120,
    };

    try {
      const res = await getComponentCompletionAndTimeSpend(
        currentlayer,
        token,
        data
      );
    } catch (error) {
      console.log(error);
    }
  };

  const startTimeSpentInterval = () => {
    if (intervalRef.current) return;

    intervalRef.current = setInterval(() => {
      if (pageType === "content") {
        const prevIndex = comButClicked;
        if (
          layerscount !== "layer3"
            ? comButClicked !== 0
            : comButClicked == prevIndex
        ) {
          handleComponentTimeSpentCreate();
        }
      }
    }, 2 * 60 * 1000);
  };

  useEffect(() => {
    startTimeSpentInterval();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [pageId]);

  return (
    <>
      {openLoginIndicationPopup && (
        <LoginIndicationPopUp
          openLoginIndicationPopup={openLoginIndicationPopup}
          setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
        />
      )}
      <SaveSuccessPopUp
        savedValue={selectedValue}
        open={openSuccessPopup}
        setopen={setopenSuccessPopup}
        fullScreenRef={fullScreenRef}
      />

      {handle && handle?.active && (
        <Image
          src={medsyLogo}
          width={173}
          height={49}
          alt=""
          onClick={() => router.push(`/${institution}/dashboard`)}
        />
      )}
      <div className="mob-second-header">
        <OptionsDrawer
          openOptions={openOptions}
          setOpenOptions={setOpenOptions}
          navbarData={data}
          layerscount={layerscount}
          setIsGrid={setIsGrid}
          isGrid={isGrid}
          isCollapse={isCollapse}
          handle={handle}
          lessonNotedId={lessonNotedId}
          setisComponentIconClicked={setisComponentIconClicked}
          handleOpen={handleOpen}
          saveNotes={saveNotes}
          pageType={pageType}
          savedNotesStatus={savedNotesStatus}
        />
      </div>
      <div className="second-header d-flex-jb" ref={currentElem}>
        {pageType === "mcq" && comButClicked !== 0 && (
          <McqHeader
            pageName={pagesData?.name}
            pageType={pageType}
            handle={handle}
          />
        )}
        <div className="second-header-left-container d-flex gap-8">
          {/* {layerscount && layerscount.has_3_layers
            ? pathnames.length == 7 && (
                <button className={"secondary-header-button"}>Learn</button>
              )
            : pathnames.length == 6 && (
                <button className={"secondary-header-button"}>Learn</button>
              )} */}
          <div className="learn-module-wrapper">
            {handle && handle.active && (
              <div className="current-active-title">
                {" "}
                {currentNames?.length > 0
                  ? currentNames[currentNames?.length - 1] === "analytics"
                    ? "Analytics and Report"
                    : currentNames[currentNames?.length - 1]
                  : currentNames?.length === 0 && path.includes("/learn")
                  ? courseName
                  : pathnames[0] === "analytics"
                  ? "Analytics and Report"
                  : pathnames[0]}
              </div>
            )}
            <LearnAccordion />
          </div>
          <div className="lesson-reader-toolbar-slot" data-lesson-reader-toolbar="desktop" />
        </div>
        <div className="second-header-right-container d-flex gap-16">
          <NotesPopUp
            open={open}
            setOpen={handleOpen}
            newNote={true}
            fullScreenRef={fullScreenRef}
          />
          {
            <div
              className="second-header-button-container cursor-ptr"
              onClick={handleOpen}>
              <Image src={plusIcon} width={16} height={16} alt="" />
              <span className="second-header-btn-text">Add note</span>
            </div>
          }

          <>
            <div
              className={`second-header-button-container cursor-ptr ${
                isPrevNull && "disabled"
              }`}
              onClick={handlePrev}>
              <Image
                src={icons[0].previousIcon}
                alt="alt"
                width={16}
                height={16}
              />
            </div>

            <div
              className={`second-header-button-container cursor-ptr ${
                isNextNull && "disabled"
              }`}
              onClick={handleNext}>
              <Image src={icons[0].nextIcon} alt="alt" width={16} height={16} />
            </div>
          </>

          <>
            {currentlayer != "layer3" && comButClicked == 0 && (
              <div className="grid-list-view-container">
                <div
                  className={isGrid ? "grid-icon-clicked" : "grid"}
                  onClick={() => setIsGrid(true)}>
                  <Image
                    src={isGrid ? icons[0].gridIconActive : icons[0].gridIcon}
                    width={16}
                    height={16}
                    alt=""
                  />
                </div>
                <div
                  className={
                    isGrid == false ? "list-icon-clicked" : "list-icon"
                  }
                  onClick={() => setIsGrid(false)}>
                  <Image
                    src={isGrid ? icons[0].listIcon : icons[0].listIconActive}
                    width={16}
                    height={16}
                    alt=""
                  />
                </div>
              </div>
            )}
          </>

          {(currentlayer != "layer3" ? comButClicked > 0 : true) &&
            pageType == "content" && (
              // <div
              //   className="second-header-accordian-container cursor-ptr"
              //   ref={accordionRef}>
              //   <Accordion
              //     expanded={expanded}
              //     onChange={() => setExpanded(!expanded)}>
              //     <AccordionSummary
              //       expandIcon={
              //         <ExpandMoreIcon
              //           sx={{
              //             color: "var(--commonBlackTextColor)",
              //           }}
              //         />
              //       }
              //       aria-controls="panel1-content"
              //       id="panel1-header"
              //       className="second-header-button-container second-header-button-container-accordian cursor-ptr">
              //       <Image
              //         src={icons[0].saveIcon}
              //         width={16}
              //         height={16}
              //         alt=""
              //       />
              //       <span>Save</span>
              //     </AccordionSummary>
              //     <AccordionDetails>
              //       <div className={`saved-options-container d-flex-col`}>
              //         <span
              //           className={`cursor-ptr d-flex-al ${
              //             savedNotesStatus?.RevisedLater && "disabled"
              //           }`}
              //           onClick={(e) => saveNotes(e.target.innerText)}>
              //           Revised Later
              //           {savedNotesStatus?.RevisedLater && (
              //             <Image
              //               src={tickIcon}
              //               alt="alt"
              //               width={16}
              //               height={16}
              //             />
              //           )}
              //         </span>
              //         <span
              //           className={`cursor-ptr d-flex-al ${
              //             savedNotesStatus?.Important && "disabled"
              //           }`}
              //           onClick={(e) => saveNotes(e.target.innerText)}>
              //           Important
              //           {savedNotesStatus?.Important && (
              //             <Image
              //               src={tickIcon}
              //               alt="alt"
              //               width={16}
              //               height={16}
              //             />
              //           )}
              //         </span>
              //         <span
              //           className={`cursor-ptr ${
              //             savedNotesStatus?.Reference && "disabled"
              //           } d-flex-al`}
              //           onClick={(e) => saveNotes(e.target.innerText)}>
              //           Reference
              //           {savedNotesStatus?.Reference && (
              //             <Image
              //               src={tickIcon}
              //               alt="alt"
              //               width={16}
              //               height={16}
              //             />
              //           )}
              //         </span>
              //       </div>
              //     </AccordionDetails>
              //   </Accordion>
              // </div>
              <div
                className="second-header-accordian-container cursor-ptr"
                ref={accordionRef}>
                <Accordion
                  expanded={expanded}
                  onChange={() => setExpanded(!expanded)}>
                  <AccordionSummary
                    expandIcon={
                      <ExpandMoreIcon
                        sx={{
                          color: "var(--commonBlackTextColor)",
                        }}
                      />
                    }
                    aria-controls="panel1-content"
                    id="panel1-header"
                    className="second-header-button-container second-header-button-container-accordian cursor-ptr">
                    <Image
                      src={icons[0].saveIcon}
                      width={16}
                      height={16}
                      alt=""
                    />
                    <span>Save</span>
                  </AccordionSummary>

                  <AccordionDetails>
                    <div className="saved-options-container d-flex-col">
                      {["Revised Later", "Important", "Reference"].map(
                        (label) => {
                          const key = label.replace(/\s/g, "");
                          const isSelected = savedNotesStatus?.[key] || false;
                          const anySelected = Object.values(
                            savedNotesStatus || {}
                          ).some((val) => val === true);
                          // const isDisabled =
                          //   anySelected && !isSelected ? true : false;

                          const isDisabled = isSelected ? true : false;

                          return (
                            <span
                              key={label}
                              className={`d-flex-al ${
                                isDisabled ? "disabled" : "cursor-ptr"
                              }`}
                              style={{
                                cursor: isDisabled ? "not-allowed" : "pointer",
                                opacity: isDisabled ? 0.6 : 1,
                              }}
                              onClick={() => {
                                if (!isDisabled) saveNotes(label);
                              }}>
                              {label}
                              {isSelected && (
                                <Image
                                  src={tickIcon}
                                  alt="alt"
                                  width={16}
                                  height={16}
                                />
                              )}
                            </span>
                          );
                        }
                      )}
                    </div>
                  </AccordionDetails>
                </Accordion>
              </div>
            )}
          {handle && !handle.active && (
            <div
              className="second-header-button-container fullscreen-btn cursor-ptr"
              onClick={handle && handle.enter}>
              <Image src={icons[0].fullScreen} width={16} height={16} alt="" />
              <span className="second-header-btn-text fullscreen-btn">
                Full Screen
              </span>
            </div>
          )}

          {handle && handle.active && (
            <div
              className="second-header-button-container cursor-ptr"
              onClick={handle && handle.exit}>
              <Image src={icons[0].fullScreen} width={16} height={16} alt="" />
              <span className="second-header-btn-text">Close</span>
            </div>
          )}

          <Image
            src={ComponentSelectionIcon}
            alt="alt"
            width={24}
            height={24}
            onClick={() => setOpenOptions(true)}
            className="component-selection-icon options-btn cursor-ptr"
          />

          <Image
            ref={componentSelectionRef}
            src={PageSelectionIcon}
            alt="alt"
            width={24}
            height={24}
            onClick={() => setisComponentIconClicked((prev) => !prev)}
            className="component-selection-icon cursor-ptr"
          />
        </div>
        {(pageType === "exam" ||
          pageType === "mcq" ||
          pageType === "test_series") && (
          <div
            className="second-header-button-container-quit cursor-ptr"
            onClick={() => setComButClicked(0)}>
            <Image src={closeIcon} width={16} height={16} alt="" />
            <span className="second-header-btn-text">Quit</span>
          </div>
        )}
      </div>
      <div className="mobile-view-btn-container">
        <div className="learn-text">Learn</div>
        <div className="lesson-reader-toolbar-slot" data-lesson-reader-toolbar="mobile" />
        <div className="mobile-view-btns-wrapper">
          <div
            className={`second-header-button-container cursor-ptr ${
              isPrevNull && "disabled"
            }`}
            onClick={handlePrev}>
            <Image
              src={icons[0].previousIcon}
              alt="alt"
              width={16}
              height={16}
            />
          </div>
          <div
            className={`second-header-button-container cursor-ptr ${
              isNextNull && "disabled"
            }`}
            onClick={handleNext}>
            <Image src={icons[0].nextIcon} alt="alt" width={16} height={16} />
          </div>
        </div>

        {subscriptionOpen && (
          <SubscriptionPopup
            subscriptionOpen={subscriptionOpen}
            setsubscriptionOpen={setsubscriptionOpen}
          />
        )}
      </div>
    </>
  );
};

export default SecondHeader;

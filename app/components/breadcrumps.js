"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
// import { Tooltip } from "@mui/material";
import "../styles/scss/components/breadcrumps.scss";
import HomeIcon from "../../public/assests/svg/homeIcon.svg";
import dropdownarrowed from "../../public/assests/svg/dropdownarrow.svg";
import breadcrumpsArrow from "../../public/assests/svg/rightArrowActive.svg";
import searchIcon from "../../public/assests/svg/searchIcon.svg";
import gotoSearchIcon from "../../public/assests/svg/gotoSearchIcon.svg";
import searchIconDark from "../../public/assests/svgDark/searchIconDark.svg";
import gotoSearchIconDark from "../../public/assests/svgDark/gotoSearchIconDark.svg";
import activeGotoLocation from "../../public/assests/svg/gotoLocationActive.svg";
import FlashCardsIcon from "../../public/assests/svg/flashcards.svg";
import ShareIcon from "../../public/assests/svg/shareUnSelectIcon.svg";
import ShareIconDark from "../../public/assests/svgDark/shareDarkUnselected.svg";
// import MedsyLogo from "../../public/assests/svg/medsyLogo.svg";
import { useTheme } from "./themeContent";
import getLayersCount from "../helper/apicalls/common/layersCount";
import getLearnSearchedData from "../helper/apicalls/common/searchLearn";
import Cookies from "js-cookie";
const Accordion = dynamic(() => import("@mui/material/Accordion"), {
  ssr: false,
});
const AccordionSummary = dynamic(
  () => import("@mui/material/AccordionSummary"),
  { ssr: false }
);
const AccordionDetails = dynamic(
  () => import("@mui/material/AccordionDetails"),
  { ssr: false }
);
const BreadToolTip = dynamic(() => import("./breadToolTip"), { ssr: false });
// const FlashCardPopUp = dynamic(() => import("../components/flashCardPopUP"), { ssr: false });
const SharePopUp = dynamic(() => import("../components/sharePopUp"), {
  ssr: false,
});
// const ToolTipAndLink = dynamic(() => import("./toolTipAndLink"), { ssr: false });

const Breadcrumps = ({ breadcrumpdata }) => {
  const token = Cookies.get("token");
  const course = Cookies.get("course");

  const [breaddata, setbreaddata] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [breadLinks, setbreadLinks] = useState([]);
  const [currentNames, setcurrentNames] = useState([]);
  const [currentLinks, setcurrentLinks] = useState([]);
  const [isOverflow, setisOverflow] = useState(false);
  const [flashcardOpen, setflashcardOpen] = useState(false);
  const [isThreeLayers, setisThreeLayers] = useState(false);
  const [open, setopen] = useState(false);
  const accordianRef = useRef();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [courseName, setCourseName] = useState("");
  const [searchText, setSearchText] = useState("");
  const [searchedData, setSearchedData] = useState([]);
  const [debouncedSearch, setDebouncedSearch] = useState(searchText);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const pathname = usePathname();
  const institution = localStorage.getItem("institution");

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

  const elementRef = useRef();
  let path = usePathname();

  let pathnames = path.split("/").filter((x) => x);

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
  };

  useEffect(() => {
    setSearchText("");
  }, [pathname]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchText);
    }, 500);

    return () => clearTimeout(handler);
  }, [searchText]);

  useEffect(() => {
    if (debouncedSearch) {
      getSearchedData(debouncedSearch);
    }
  }, [debouncedSearch]);

  const getSearchedData = async (query) => {
    try {
      if (searchText) {
        const res = await getLearnSearchedData(course, query, token);
        const data = await res.json();
        setSearchedData(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const layerscount = async () => {
    try {
      if (pathnames[4]) {
        const res = await getLayersCount(pathnames[4], token);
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
    let basepath = `/${institution}/learn/${course ? course : pathnames[3]}`;
    currentlinks.push(basepath);

    if (breadcrumpdata?.length) {
      if (pathnames[3]) {
        const yearData = breadcrumpdata[0]?.year;
        const newyearData = breadcrumpdata[0]?.year;

        // let userFilterYears = [];
        // const userCourseYear = localStorage.getItem("yearKey");

        // if (userCourseYear && Array.isArray(newyearData)) {
        //   for (const item of newyearData) {
        //     if (item[userCourseYear] !== undefined) {
        //       userFilterYears.push(item);
        //       break;
        //     }
        //   }
        // }

        if (newyearData) extractedBreadcrumps?.push(yearData);

        let yearlinks = [];
        newyearData?.forEach((val) => {
          yearlinks?.push(`${basepath}/${Object?.keys(val)}`);
        });

        if (yearData) {
          const decodedPath = decodeURIComponent(pathnames[3]);

          const matchedYearObject = yearData?.find(
            (val) => Object?.keys(val)[0] === decodedPath
          );

          if (matchedYearObject) {
            currentpaths?.push(Object?.values(matchedYearObject)[0]);
          }
        }

        basepath += "/" + pathnames[3];
        currentlinks.push(basepath);

        links.push(yearlinks);
      }

      if (pathnames[4]) {
        const decodedPath2 = decodeURIComponent(pathnames[3]);
        const decodedPath3 = decodeURIComponent(pathnames[4]);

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

        basepath += "/" + pathnames[4];
        currentlinks.push(basepath);
      }

      if (pathnames[5]) {
        const decodedPath3 = decodeURIComponent(pathnames[4]);
        const decodedPath4 = decodeURIComponent(pathnames[5]);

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

          basepath += "/" + pathnames[5];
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
          basepath += "/" + pathnames[5];
          currentlinks.push(basepath);
        }
      }

      if (pathnames[6]) {
        const decodedPath4 = decodeURIComponent(pathnames[5]);
        const decodedPath5 = decodeURIComponent(pathnames[6]);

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

          basepath += "/" + pathnames[6];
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

          basepath += "/" + pathnames[6];
          currentlinks.push(basepath);
        }
      }

      if (pathnames[7]) {
        const decodedPath5 = decodeURIComponent(pathnames[6]);
        const decodedPath6 = decodeURIComponent(pathnames[7]);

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

        basepath += "/" + pathnames[7];
        currentlinks.push(basepath);
      }
    }

    setbreaddata(extractedBreadcrumps);
    setbreadLinks(links);
    setcurrentLinks(currentlinks);
    setcurrentNames(currentpaths);
    localStorage.setItem("currentnames", JSON.stringify(currentpaths));
  };

  const handleSearchGoto = (path) => {
    router.push(`/${institution}/learn${path}`);
    setSearchedData([]);
    setSearchText("");
  };

  const checkOverflow = () => {
    if (elementRef.current) {
      setisOverflow(
        elementRef.current.scrollHeight > elementRef.current.clientHeight
      );
    }
  };
  useEffect(() => {
    checkOverflow();
  }, [isOverflow, path, elementRef.current]);
  useEffect(() => {
    extractData();
  }, [path, isThreeLayers, breadcrumpdata]);
  useEffect(() => {
    pathnames[1] == "learn" && layerscount();
  }, [path]);

  useEffect(() => {
    localStorage.setItem("currentnames", JSON.stringify(currentNames));
  }, [currentNames]);

  const handleClickOutside = (event) => {
    if (accordianRef.current && !accordianRef.current.contains(event.target)) {
      setExpanded(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const hasCheckedRef = useRef(false);

  useEffect(() => {
    if (
      hasCheckedRef.current === false &&
      path.includes("/learn") &&
      Array.isArray(breadLinks) &&
      breadLinks.length > 0 &&
      breadLinks.some((links) => Array.isArray(links) && links.length > 0)
    ) {
      const allLinks = breadLinks.flat();

      const isAvailable = allLinks.some((val) => {
        return val === path || val.includes(path) || path.includes(val);
      });

      hasCheckedRef.current = true;

      if (!isAvailable) {
        router.push(`${institution}/learn/${course || pathnames[3]}`);
      }
    }
  }, [path, breadLinks]);

  const getImageSrc = (index) => {
    const isHovered = hoveredIndex === index;

    if (theme === "dark") {
      return isHovered ? activeGotoLocation : gotoSearchIconDark;
    } else {
      return isHovered ? activeGotoLocation : gotoSearchIcon;
    }
  };

  const formatBreadName = (value) => {
    const normalized = String(value || "").toLowerCase().trim();
    if (normalized === "analytics") return "Analytics and Report";
    if (normalized === "doapstudent" || normalized === "skillassessment") {
      return "Skill Assessment";
    }
    return value;
  };

  // const handleOpenNewUi = () => {
  //   window.dispatchEvent(
  //     new CustomEvent("medsy-new-ui-change", {
  //       detail: { enabled: true },
  //     })
  //   );
  // };

  // const canOpenNewUi =
  //   path?.includes("/learn") ||
  //   path?.includes("/doapstudent") ||
  //   path?.includes("/skillassessment");
  const canShowLearnActions =
    path?.includes("/learn") || path?.includes("/dashboard");

  return (
    <>
      <SharePopUp open={open} setopen={setopen} />
      <div
        className="breadcrumps-main-container w-100"
        key={path}
        ref={accordianRef}>
        <div className="breadcrumps-title d-flex gap-8 w-100">
          <div className="current-page-text-wrapper">
            <div className="current-page-text cursor-ptr">
              {currentNames?.length > 0
                ? formatBreadName(currentNames[currentNames?.length - 1])
                : currentNames?.length === 0 && path.includes("/learn")
                ? courseName
                : pathnames[1] === "analytics"
                ? "Analytics and Report"
                : formatBreadName(pathnames[1])}
            </div>
          </div>
          {/* {path && path?.includes("dashboard") && (
            <div
              className="flashcards-btn-container d-flex gap-8 cursor-ptr"
              onClick={() => setflashcardOpen(true)}
            >
              <Image src={FlashCardsIcon} alt="alt" width={16} height={16} />
              <button className="cursor-ptr">FlashCards</button>
            </div>
          )} */}
          <div className="share-search-main">
            {/* {canOpenNewUi ? (
              <button
                type="button"
                className="new-ui-toggle-btn cursor-ptr"
                onClick={handleOpenNewUi}>
                New UI
              </button>
            ) : null} */}

            {path && canShowLearnActions && (
                <>
                  <div
                    className="share-container d-flex gap-8 cursor-ptr"
                    onClick={() => setopen(true)}>
                    <Image
                      src={theme === "dark" ? ShareIconDark : ShareIcon}
                      alt="alt"
                      width={16}
                      height={16}
                    />
                    <span>Share</span>
                  </div>

                  <div className="search-wrapper">
                    <div className="search-container d-flex gap-8 align-center">
                      <Image
                        src={theme === "dark" ? searchIconDark : searchIcon}
                        alt="search"
                        width={16}
                        height={16}
                      />
                      <input
                        type="text"
                        placeholder="Search"
                        className="search-input"
                        value={searchText}
                        onChange={(e) => handleSearchChange(e)}
                      />
                    </div>

                    {searchText && (
                      <div className="search-dropdown">
                        {searchedData?.length > 0 ? (
                          searchedData.map((item, index) => (
                            <div
                              className="search-item d-flex justify-between"
                              key={index}
                              onMouseEnter={() => setHoveredIndex(index)}
                              onMouseLeave={() => setHoveredIndex(null)}
                              onClick={() => handleSearchGoto(item?.path)}>
                              <div>
                                <div className="search-title">{item?.name}</div>
                                <div className="search-subtitle">
                                  {item?.child_name}
                                </div>
                              </div>
                              <Image
                                src={getImageSrc(index)}
                                alt="open"
                                width={16}
                                height={16}
                                style={{ cursor: "pointer" }}
                              />
                            </div>
                          ))
                        ) : (
                          <div className="search-item no-data">
                            No data found
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}

            {/* <div className='search-container'>
              <Image src={searchIcon} alt='alt' width={16} height={16} />
              <input type='search' name='search' id='' placeholder='search' />
            </div> */}
            {path && path?.includes("/blog") ? (
              <div className="go-to-app-btn ">
                <button
                  className="cursor-ptr"
                  onClick={() => router.push("/signIn")}>
                  Go to App
                </button>
              </div>
            ) : null}
          </div>
        </div>
        {path &&
          !path?.includes("dashboard") &&
          !path?.includes("blog") &&
          !path?.includes("report") && (
            <div className="breadcrumps">
              <div className="breadcrumps-home-container">
                <Link
                  href={`/${institution}/learn/${
                    (course && course) || (pathnames[3] && pathnames[3])
                  }`}
                  className="home-button">
                  <Image src={HomeIcon} width={16} height={16} alt="" />
                </Link>
              </div>
              {currentNames?.map(
                (item, key) =>
                  item?.length > 0 && (
                    <div className="breadcrumps-top-container" key={key}>
                      <div className="breadcrumbs-arrow-container">
                        {
                          <Image
                            src={breadcrumpsArrow}
                            width={20}
                            height={20}
                            alt=""
                          />
                        }
                      </div>
                      <div
                        className="breadcrumps-container"
                        key={`container-${key}`}>
                        <Accordion
                          key={`accordion-${key}`}
                          expanded={expanded === `panel${key}`}
                          onChange={handleChange(`panel${key}`)}
                          elevation={0}>
                          <AccordionSummary
                            key={`summary-${key}`}
                            expandIcon={
                              <Image
                                src={dropdownarrowed}
                                alt="alt"
                                width={16}
                                height={16}
                              />
                            }
                            aria-controls={`panel${key}-content`}
                            id={`panel${key}-header`}>
                            <BreadToolTip
                              currentName={formatBreadName(currentNames[key])}
                              currentLink={currentLinks[key + 1]}
                            />
                          </AccordionSummary>
                          {/* {item?.length > 0 &&
                            item?.map((val, ind) => (
                              <AccordionDetails
                                key={`accordian-detail-${ind}`}
                                onClick={() => setExpanded("")}
                              >
                                <BreadToolTip
                                  breadlinks={breadLinks[key][ind]}
                                  setExpanded={setExpanded}
                                  value={val}
                                />
                              </AccordionDetails>
                            ))} */}

                          {breaddata[key]?.length > 0 &&
                            breaddata[key]?.map((val, ind) => (
                              <AccordionDetails
                                key={`accordian-detail-${ind}`}
                                onClick={() => setExpanded("")}>
                                <BreadToolTip
                                  breadlinks={breadLinks[key][ind]}
                                  setExpanded={setExpanded}
                                  value={val}
                                />
                              </AccordionDetails>
                            ))}
                        </Accordion>
                      </div>
                    </div>
                  )
              )}
            </div>
          )}
      </div>
    </>
  );
};
export default Breadcrumps;

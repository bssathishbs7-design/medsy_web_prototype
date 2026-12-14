"use client";
import React, { useEffect, useRef, useState } from "react";
import "../../styles/scss/components/navbar.scss";
import Link from "next/link";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Image from "next/image";
import learnIcon from "../../../public/assests/svg/learnIcon.svg";
import learnActiveIcon from "../../../public/assests/svg/learnActiveIcon.svg";
import arrowIconUnselected from "../../../public/assests/svg/arrowIconUnSelect.svg";
import arrowIconSelected from "../../../public/assests/svg/arrowIconSelect.svg";
import { Tooltip, Typography } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";
import getNavbarDataApi from "../../helper/apicalls/navbar";
import Cookies from "js-cookie";
import NavToolTip from "../../components/navToolTip";
import { NavbarData } from "./navbarCommonData";
const LearnModule = ({
  currentnames,
  isNavCollapse,
  setIsNavCollapse,
  setburgerState,
}) => {
  const path = usePathname();
  const pathnames = path?.split("/").filter((val) => val != "");
  const [clickedOptions, setclickedOptions] = useState("");
  const [clickedChildOptions, setClickedChildOptions] = useState("");
  const [expandedGrandChildKeys, setExpandedGrandChildKeys] = useState(
    new Set()
  );
  const [previousRoute, setPreviousRoute] = useState(null);

  const [formattedLinks, setformattedLinks] = useState([]);
  const [navData, setnavData] = useState([]);
  const [token, settoken] = useState("");
  const [activekeys, setactivekeys] = useState([]);
  const router = useRouter();
  const Navbardata = NavbarData();
  const [hit, setHit] = useState(false);
  const institution = localStorage?.getItem("institution");

  const cookieCourse = Cookies.get("course");
  let courseKey = cookieCourse ? cookieCourse : pathnames[2];

  const getNavbarData = async () => {
    try {
      if (courseKey?.length) {
        const res = await getNavbarDataApi(courseKey, token);

        if (res.ok) {
          const data = await res.json();
          const newdata = [{ name: "Learn", key: "learn", section: [data] }];
          const formattedLinks = linksForMenus(newdata);
          setnavData(data);
          localStorage.setItem("data", JSON.stringify(data));
          setformattedLinks(formattedLinks);
          localStorage.setItem("courseName", data?.name);
        }
      }
    } catch (err) {
      console.log(err);
    }
  };

  const [isNavHover, setIsNavHover] = useState(false);

  // useEffect(() => {
  //   const navElement = document.querySelector(".collapse");

  //   if (!navElement) return;

  //   const handleMouseEnter = () => setIsNavHover(true);
  //   const handleMouseLeave = () => setIsNavHover(false);

  //   navElement.addEventListener("mouseenter", handleMouseEnter);
  //   navElement.addEventListener("mouseleave", handleMouseLeave);

  //   return () => {
  //     navElement.removeEventListener("mouseenter", handleMouseEnter);
  //     navElement.removeEventListener("mouseleave", handleMouseLeave);
  //   };
  // }, []);

  // useEffect(() => {
  //   !navData?.length && courseKey && getNavbarData();
  // }, [hit, courseKey]);

  useEffect(() => {
    if (path.includes("/dashboard") && !navData?.length) {
      setHit((prev) => !prev);
    }
  }, [path]);

  const linksForMenus = (links, parentPath = "") => {
    return (
      links?.length > 0 &&
      links?.map((item, ind) => {
        const currentPath = `${parentPath}/${item?.key}`;

        return {
          ...item,
          link: currentPath,
          section: linksForMenus(item?.section, currentPath),
        };
      })
    );
  };

  const handleChange = (panel) => (event, newExpanded) => {
    setclickedOptions(newExpanded ? panel : false);
    // handelRoute();
  };

  const handleChildChange = (panel) => (event, newExpanded) => {
    setClickedChildOptions(newExpanded ? panel : false);
  };

  const handleGrandChildChange = (panel) => (event, isExpanded) => {
    setExpandedGrandChildKeys((prev) => {
      const newSet = new Set(prev);
      if (isExpanded) {
        newSet.add(panel);
      } else {
        newSet.delete(panel);
      }
      return newSet;
    });
  };

  const handleColor = (currenheirarchy) => {
    setactivekeys(currenheirarchy);
  };

  const renderSubmenus = (section, depth, parentheirarchy) => {
    return (
      <>
        {section.map((item, key) => {
          const currenheirarchy = [...parentheirarchy, item.key];

          const isActive =
            Array.isArray(activekeys) &&
            activekeys.some((key) => key === item.key);
          return (
            <Accordion
              className="accordian"
              key={key}
              onChange={handleGrandChildChange(item?.key)}
              expanded={expandedGrandChildKeys.has(item?.key)}>
              <AccordionSummary
                expandIcon={
                  item?.section?.length > 0 ? (
                    <ExpandMoreIcon
                      className="expand_more-icon"
                      sx={{
                        width: "16px",
                        height: "16px",
                      }}
                    />
                  ) : (
                    ""
                  )
                }
                aria-controls="panel1-content"
                id="panel1-header">
                <div className="learn-cont" style={{ paddingLeft: 14 * depth }}>
                  <Image
                    src={isActive ? arrowIconSelected : arrowIconUnselected}
                    width={12}
                    height={12}
                    alt=""
                  />
                  <NavToolTip
                    link={item?.link}
                    handleColor={handleColor}
                    activekeys={activekeys}
                    path={path}
                    itemkey={item?.key}
                    name={item?.name}
                    currenheirarchy={currenheirarchy}
                    isActive={isActive}
                    setburgerState={setburgerState}
                  />
                </div>
              </AccordionSummary>
              <>
                {item?.section?.length > 0 &&
                  renderSubmenus(item?.section, depth + 1, currenheirarchy)}
              </>
            </Accordion>
          );
        })}
      </>
    );
  };

  const handelRoute = () => {
    console.log("handle route clear");
    // if (pathnames?.length == 1 && pathnames[0] == "learn") {
    const url = `/learn/${cookieCourse ? cookieCourse : pathnames[2]}`;
    localStorage.setItem("previousRoute", JSON.stringify(url));
    if (!pathnames.includes("learn") || url !== previousRoute) {
      setburgerState && setburgerState(false);
      router.push(url);
    }
    // }
  };

  useEffect(() => {
    const localData = localStorage.getItem("data");
    try {
      if (localData) {
        const parsedData = JSON.parse(localData);
        setnavData(parsedData);
        const newdata = [
          { name: "Learn", key: "learn", section: [parsedData] },
        ];
        const formattedLinks = linksForMenus(newdata);
        setformattedLinks(formattedLinks);
      }
    } catch (e) {
      console.log(e);
    }
  }, []);

  useEffect(() => {
    if (localStorage.getItem("previousRoute")) {
      setPreviousRoute(JSON.parse(localStorage.getItem("previousRoute")));
    }

    pathnames?.length == 1 &&
      pathnames[0] == "learn" &&
      router.push(`/${institution}/learn/${cookieCourse}`);
  }, []);

  return (
    <>
      {formattedLinks?.length == 0 && (
        <div className={`navbar-body-cont w-100 `}>
          <div
            className={`main-learn-cont w-100 ${
              pathnames[0] == "learn" && "navbar-clicked-option "
            }`}
            onClick={() => {
              setclickedOptions("learn");
              setactivekeys([]);
              router.push(`/${institution}/learn/${cookieCourse}`);
            }}>
            <Image
              src={
                pathnames[0] === "learn"
                  ? Navbardata[1]?.activeIcon
                  : Navbardata[1]?.icon
              }
              width={16}
              height={16}
              alt=""
            />

            <Link
              href={`${institution}/learn/${cookieCourse}`}
              onClick={() => {
                setclickedOptions("learn");
                setactivekeys([]);
              }}>
              <span className="navbar-text">Learn</span>
            </Link>
          </div>
        </div>
      )}

      {/* {formattedLinks?.length > 0 &&
        formattedLinks.map((item, key) => (
          <div
            className={`navbar-body-cont breadcrumps-mobile-view-content`}
            key={key}>
            <Accordion
              className={`accordian ${isNavCollapse ? "collapsed-mode" : ""}`}
              onChange={handleChange(item.key)}
              expanded={clickedOptions === item.key}>
              <AccordionSummary
                onClick={() => handelRoute()}
                style={{
                  backgroundColor:
                    pathnames[0] === "learn"
                      ? "var(--navbarSelectedOptionsBackgroundColor)"
                      : "var(--commonContainerBackground)",
                  borderRadius: "8px",
                }}
                expandIcon={
                  item?.section?.length > 0 ? (
                    <ExpandMoreIcon
                      className="expand_more-icon"
                      sx={{
                        width: "16px",
                        height: "16px",
                        color:
                          pathnames[0] === "learn"
                            ? "var(--greenText)"
                            : "var(--commonBlackTextColor)",
                      }}
                    />
                  ) : null
                }
                aria-controls="panel1-content"
                id="panel1-header">
                <div className="main-learn-cont">
                  <Image
                    src={
                      pathnames[0] === "learn"
                        ? Navbardata[1]?.activeIcon
                        : Navbardata[1]?.icon
                    }
                    width={16}
                    height={16}
                    alt=""
                  />
                  <Typography
                    style={{
                      color: path.includes(item.key)
                        ? "var(--navbarSelectedOptionTextColor)"
                        : "var(--secondaryTextColor)",
                      fontWeight: path.includes(item.key) ? "500" : "400",
                    }}
                    onClick={() => handleColor(item.key)}
                    className="accordian-main-name">
                    <span className="navbar-text">{item.name}</span>
                  </Typography>
                </div>
              </AccordionSummary>

              <div className="accordian-details-container -webkit-scrollbar -webkit-scrollbar-track -webkit-scrollbar-thumb">
                {item?.section?.map((val, ind) => (
                  <Accordion
                    className="accordian"
                    key={ind}
                    expanded={clickedChildOptions === val.key}
                    onChange={handleChildChange(val.key)}>
                    <AccordionSummary
                      expandIcon={
                        item?.section?.length > 0 ? (
                          <ExpandMoreIcon
                            sx={{ width: "16px", height: "16px" }}
                          />
                        ) : null
                      }
                      aria-controls="panel1-content"
                      id="panel1-header">
                      <div className="learn-cont">
                        <Image
                          src={
                            activekeys?.includes(val.key)
                              ? arrowIconSelected
                              : arrowIconUnselected
                          }
                          width={12}
                          height={12}
                          alt="arrow"
                        />
                        <NavToolTip
                          link={val.link}
                          handleColor={handleColor}
                          activekeys={activekeys}
                          path={path}
                          valkey={item.key}
                          itemkey={item.key}
                          name={val.name}
                          setburgerState={setburgerState}
                        />
                      </div>
                    </AccordionSummary>

                    <AccordionDetails>
                      {val?.section?.length > 0 &&
                        renderSubmenus(val?.section, 2, [val.key])}
                    </AccordionDetails>
                  </Accordion>
                ))}
              </div>
            </Accordion>
          </div>
        ))} */}
    </>
  );
};

export default LearnModule;

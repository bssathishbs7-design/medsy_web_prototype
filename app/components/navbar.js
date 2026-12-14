"use client";
import React, { use, useEffect, useRef, useState } from "react";
import "../styles/scss/components/navbar.scss";
import Link from "next/link";
import Image from "next/image";
import logoIcon from "../../public/assests/svg/logoIcon.svg";
// import MedsyLogo from "../../public/assests/svg/medsyLogo.svg";
import MedsyLogo from "../../public/assests/svg/newNavHeaderImage.svg";
import collapseIconLeft from "../../public/assests/svg/collapseIconLeft.svg";
import collapseIconRight from "../../public/assests/svg/collapseIconRight.svg";
import lightArrowRight from "../../public/assests/svg/darkRightArrow.svg";
import lightActiveArrowRight from "../../public/assests/svg/rightArrowActive.svg";
import newActiveRecallIcon from "../../public/assests/svg/newActiveRecallIcon.svg";
import newActiveRecallActiveIcon from "../../public/assests/svg/newActiveRecallSelectedIcon.svg";
import reportIcon from "../../public/assests/svg/reportAproblemIcon.svg";
import supportIcon from "../../public/assests/svg/supportIcon.svg";
import activeSupportIcon from "../../public/assests/svg/activeSupportIcon.svg";
import walkthrough from "../../public/assests/svg/walkthroughIcon.svg";
import walkthroughActiveIcon from "../../public/assests/svg/walkthroughActiveIcon.svg";
import { usePathname, useRouter } from "next/navigation";
import { requestSkillAssessmentFullscreen } from "../utils/skillAssessmentFullscreen";
import MobNavbarDrawer from "./mobNavbarDrawer";
import ReportIcon from "../../public/assests/svg/reportIcon.svg";
import ProfileIcon from "../../public/assests/svg/profileIcon.svg";
import { NavbarData } from "../helper/common/navbarCommonData";
import Popper from "@mui/material/Popper";
import { styled } from "@mui/system";
import ProfileIconSelected from "../../public/assests/svg/profileIconSelected.svg";
import ReportIconSelected from "../../public/assests/svg/reportIconSeleted.svg";
import logoutIcon from "../../public/assests/svg/logoutIcon.svg";
import logoutHoverIcon from "../../public/assests/svg/logoutHoverIcon.svg";
import activeLogoutIcon from "../../public/assests/svg/activeLogoutIcon.svg";
import LearnModule from "../helper/common/learnModule";
import getNavbarData from "../helper/apicalls/navbar";
import ConfirmSignOutPopup from "./confirmSignOutPopup";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import { isTokenValid, logout } from "../commonFunction/commonFunction";

const Navbar = ({ burgerState, currentnames, setburgerState }) => {
  const path = usePathname();
  const pathnames = path?.split("/").filter((val) => val != "");

  // Extract the key (first segment) and the actual route (second segment)
  const routeKey = pathnames[0]; // This is your dynamic key
  const actualRoute = pathnames[1] || ""; // This is the actual page route
  const thirdSegment = pathnames[2] || ""; // For nested routes

  const [isNavCollapse, setIsNavCollapse] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const [isOverflow, setisOverflow] = useState(false);
  const [clickedOptions, setclickedOptions] = useState("");
  const [formattedLinks, setformattedLinks] = useState([]);
  const [navData, setnavData] = useState({});
  const [isOpenSignOutPopup, setIsOpenSignOutPopup] = useState(false);
  const [isSupportHover, setIsSupportHover] = useState(false);
  const [isWalkThroughHover, setIsWalkThroughHover] = useState(false);
  const Navbardata = NavbarData();
  const Navbartwodata = [];
  const [anchor, setAnchor] = useState(null);
  const anchorRef = useRef(null);
  const popupRef = useRef(null);
  const router = useRouter();
  const token = Cookies.get("token");
  const [cookieCourse, setCookieCourse] = useState(Cookies.get("course"));
  let openDrawer;
  let role;
  if (typeof window !== "undefined") {
    role = localStorage.getItem("role");
  }
  const normalize = (str) =>
    (str || "")
      .toString()
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]/g, "");

  const handleMenuClick = (event) => {
    event.stopPropagation();
    setAnchor((prevAnchor) => (prevAnchor ? null : anchorRef.current));
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const newCourse = Cookies.get("course");
      if (newCourse !== cookieCourse) {
        setCookieCourse(newCourse);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [cookieCourse]);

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

  useEffect(() => {
    setclickedOptions(actualRoute);
    if (
      pathnames.length > 1 &&
      actualRoute === "learn" &&
      !thirdSegment &&
      !cookieCourse
    ) {
      logout();
    }
  }, [path]);

  const isNavbarHasPermission =
    path.includes("/signIn") ||
    path.includes("/signUp") ||
    path.includes("/forgot-password") ||
    path.includes("/reset-password") ||
    path.includes("/blog") ||
    path.includes("/terms-and-conditions") ||
    path.includes("/privacy-policy") ||
    path.includes("/cancelpolicy") ||
    path.includes("/refundpolicy") ||
    path.includes("/our-team") ||
    path.includes("/aboutus") ||
    path.includes("/coursehome") ||
    path.includes("/coursedetails") ||
    path.includes("/universities") ||
    path.includes("/institutions") ||
    path.includes("/marketing") ||
    path.includes("/yearwise") ||
    path.includes("/universities") ||
    path.includes("/login") ||
    path == "/"
      ? null
      : true;

  useEffect(() => {
    setIsOpenSignOutPopup(false);
  }, []);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    let observer;
    let navElement;

    const checkAndUpdatePopup = () => {
      if (!navElement) return;
      const width = navElement.getBoundingClientRect().width;
      if (width > 75 && anchor !== null) {
        setAnchor(anchorRef.current);
      } else {
        if (width === 75) {
          setAnchor(null);
        }
      }
    };

    const setupListeners = () => {
      if (!navElement) return;

      checkAndUpdatePopup();

      observer = new MutationObserver(checkAndUpdatePopup);
      observer.observe(navElement, {
        attributes: true,
        attributeFilter: ["class", "style"],
      });

      navElement.addEventListener("mouseenter", checkAndUpdatePopup);
      navElement.addEventListener("mouseleave", checkAndUpdatePopup);
    };

    const interval = setInterval(() => {
      navElement = document.getElementsByClassName("navbar-container")[0];
      if (navElement) {
        clearInterval(interval);
        setupListeners();
      }
    }, 100);

    return () => {
      clearInterval(interval);
      if (observer) observer.disconnect();
      if (navElement) {
        navElement.removeEventListener("mouseenter", checkAndUpdatePopup);
        navElement.removeEventListener("mouseleave", checkAndUpdatePopup);
      }
    };
  }, []);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem("isNavCollapse", isNavCollapse.toString());
    }
  }, [isNavCollapse, isClient]);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      const element = document.getElementsByClassName("disable-hover")[0];
      if (element) {
        const timer = setTimeout(() => {
          element.classList.remove("disable-hover");
        }, 1000);
        return () => clearTimeout(timer);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (burgerState) {
      setIsNavCollapse(false);
    }
  }, [burgerState]);

  if (!isClient) return null;

  // // Function to build URLs with the current key
  // const buildUrl = (route) => {
  //   if (!routeKey) return route; // Fallback if no key
  //   return `/${routeKey}${route}`;
  // };

  const buildUrl = (route) => {
    const institution = routeKey || localStorage.getItem("institution") || "medsy";
    return `/${institution}${route}`;
  };

  return (
    isNavbarHasPermission && (
      <>
        <div
          className={
            isNavCollapse
              ? `navbar-container collapse disable-hover`
              : "navbar-container"
          }
        >
          <div className={"navbar-body"}>
            <div className="navbar-header">
              <Image
                src={MedsyLogo}
                alt=""
                width={173}
                height={49}
                className="cursor-ptr navbar-text header-logo"
                onClick={() => router.push(buildUrl("/dashboard"))}
              />
              {isNavCollapse && (
                <Image
                  src={logoIcon}
                  width={32}
                  height={32}
                  className="cursor-ptr navbar-icon"
                  alt=""
                  onClick={() => router.push(buildUrl("/dashboard"))}
                />
              )}
            </div>
            <div className="navbar-body-main-container">
              {Navbardata.map((navbardata, index) => {
                const expectedPath =
                  navbardata?.name === "Active Recall"
                    ? "active-recall"
                    : navbardata?.name === "Learn"
                      ? `learn`
                      : navbardata?.name === "Adaptive Learning"
                        ? "adaptive-learning"
                        : ["doapstudent", "skillassessment"].includes(
                            normalize(navbardata?.name),
                          )
                          ? "doapstudent"
                          : normalize(navbardata?.name) === "analyticsandreport"
                            ? "analytics"
                            : normalize(navbardata?.name);

                // Check if current route matches the expected path
                const isActive = actualRoute === expectedPath;

                if (!normalize(navbardata?.route.includes(actualRoute))) {
                  return null;
                }

                return (
                  <div
                    className={
                      navbardata?.name === "test" && actualRoute == "test"
                        ? "navbar-body-main-active"
                        : "navbar-body-main "
                    }
                    key={index}
                  >
                    <div key={index} className={`navbar-body-cont w-100`}>
                      <div
                        className={`main-learn-cont w-100 ${
                          isActive &&
                          clickedOptions != "help" &&
                          "navbar-clicked-option "
                        }`}
                      >
                        <Link
                          href={buildUrl(
                            `/${
                              navbardata?.name === "Active Recall"
                                ? "active-recall"
                                : navbardata?.name === "Learn"
                                  ? `learn/${cookieCourse}`
                                  : navbardata?.name === "Adaptive Learning"
                                    ? "adaptive-learning"
                                    : navbardata?.name === "My Assessment"
                                      ? `my-assessment`
                                      : [
                                            "doapstudent",
                                            "skillassessment",
                                          ].includes(
                                            normalize(navbardata?.name),
                                          )
                                        ? "doapstudent"
                                        : normalize(navbardata?.name) ==
                                            "analyticsandreport"
                                          ? "analytics"
                                          : normalize(navbardata?.name)
                            }`,
                          )}
                          onClick={(e) => {
                            const isSkillAssessment =
                              [
                                "doapstudent",
                                "skillassessment",
                              ].includes(normalize(navbardata?.name));
                            const isMyAssessment =
                              navbardata?.name === "My Assessment";

                            setclickedOptions(
                              isSkillAssessment
                                ? "doapstudent"
                                : `${`${normalize(navbardata?.name)}`}`,
                            );

                            if (isSkillAssessment) {
                              e.preventDefault();
                              if (!document.fullscreenElement && !document.webkitFullscreenElement) {
                                requestSkillAssessmentFullscreen();
                              }
                              window.dispatchEvent(
                                new CustomEvent("medsy-new-ui-change", {
                                  detail: { enabled: true },
                                }),
                              );
                            } else if (!isMyAssessment) {
                              window.dispatchEvent(
                                new CustomEvent("medsy-new-ui-change", {
                                  detail: { enabled: false },
                                }),
                              );
                            }

                            if (isMyAssessment) {
                              window.dispatchEvent(
                                new CustomEvent("medsy-new-ui-change", {
                                  detail: {
                                    enabled: true,
                                    module: "assessment",
                                    assessmentPage: "my-assessment",
                                  },
                                }),
                              );
                            }

                            if (window.innerWidth <= 768 && setburgerState) {
                              setburgerState(false);
                            }
                          }}
                          className={`navbar-data-link-div w-100 ${
                            isActive ? "selected" : ""
                          }`}
                        >
                          <Image
                            src={navbardata?.icon}
                            width={24}
                            height={24}
                            alt=""
                            className="default-icon"
                          />
                          <Image
                            src={navbardata?.activeIcon}
                            width={24}
                            height={24}
                            alt=""
                            className="hover-icon"
                          />
                          <>
                            <span className="navbar-text">
                              {navbardata?.name}
                            </span>
                          </>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="navbar-footer d-flex-col d-flex-js w-100">
            <div className="navbar-footer-top d-flex-col">
              <div
                className={`navbar-footer-report-problem-container d-flex-al gap-8 ${
                  (actualRoute == "report" || actualRoute == "support") &&
                  "navbar-clicked-option selected"
                } navbar-data-link-div`}
              >
                <Image
                  src={ReportIcon}
                  width={24}
                  height={24}
                  alt=""
                  className="default-icon"
                />
                <Image
                  src={ReportIconSelected}
                  width={24}
                  height={24}
                  alt=""
                  className="hover-icon"
                />

                <Link
                  className="w-100 navbar-text"
                  href=""
                  onClick={(e) => {
                    handleMenuClick(e);
                  }}
                  ref={anchorRef}
                >
                  <div className="d-flex-al d-flex-jb help-nav-text">
                    Help
                    <Image
                      src={
                        clickedOptions === "help" ||
                        clickedOptions === "support"
                          ? lightActiveArrowRight
                          : lightArrowRight
                      }
                      alt=""
                      width={24}
                      height={24}
                    />
                  </div>
                </Link>
                <div
                  className={`popup-body mobile-view-body ${
                    anchor ? "popup-menu-show" : "popup-menu-hide"
                  }`}
                  style={{ zIndex: "1000" }}
                >
                  <div>
                    <div
                      className="popup-menus cursor-ptr d-flex-col"
                      ref={popupRef}
                      onClick={() => {
                        if (window.innerWidth <= 768 && setburgerState) {
                          setburgerState(false);
                        }
                      }}
                    >
                      <Link
                        href={buildUrl("/support")}
                        className={`support popper-menu d-flex-al gap-8 navbar-text ${
                          actualRoute.includes("support")
                            ? "navbar-clicked-option"
                            : "navbar-unselected-option"
                        }`}
                        onClick={() => {
                          setAnchor(null);
                          setclickedOptions("help");
                        }}
                        onMouseEnter={() => setIsSupportHover(true)}
                        onMouseLeave={() => setIsSupportHover(false)}
                      >
                        <Image
                          src={supportIcon}
                          width={20}
                          height={20}
                          alt=""
                          className="popup-default-icon"
                        />
                        <Image
                          src={activeSupportIcon}
                          width={20}
                          height={20}
                          alt=""
                          className="popup-hover-icon"
                        />
                        Support
                      </Link>
                      <Link
                        href={""}
                        className="walkthrough popper-menu d-flex-al gap-8 navbar-text"
                        onClick={() => setAnchor(null)}
                        onMouseEnter={() => setIsWalkThroughHover(true)}
                        onMouseLeave={() => setIsWalkThroughHover(false)}
                      >
                        <Image
                          src={walkthrough}
                          width={20}
                          height={20}
                          alt=""
                          className="popup-default-icon"
                        />
                        <Image
                          src={walkthroughActiveIcon}
                          width={20}
                          height={20}
                          alt=""
                          className="popup-hover-icon"
                        />
                        Walkthrough
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {role === "superadmin" && (
                <div className="navbar-footer-profile-container d-flex gap-8">
                  <Link
                    href={`/universities`}
                    onClick={() => {
                      router.push("/universities");
                    }}
                    className="navbar-bottom-link-div w-100 navbar-data-link-div"
                  >
                    <Image
                      src={newActiveRecallIcon}
                      width={24}
                      height={24}
                      alt=""
                      className="default-icon"
                    />
                    <Image
                      src={newActiveRecallActiveIcon}
                      width={24}
                      height={24}
                      alt=""
                      className="hover-icon"
                    />
                    {<span className="navbar-text">Switch</span>}
                  </Link>
                </div>
              )}

              <div
                className={`navbar-footer-profile-container d-flex gap-8 ${
                  actualRoute == "profile" && "navbar-clicked-option"
                }`}
              >
                <Link
                  href={buildUrl("/profile")}
                  onClick={() => {
                    setclickedOptions("profile");

                    if (window.innerWidth <= 768 && setburgerState) {
                      setburgerState(false);
                    }
                  }}
                  className={`navbar-bottom-link-div w-100 navbar-data-link-div ${
                    actualRoute === "profile" ? "selected" : ""
                  }`}
                >
                  <Image
                    src={ProfileIcon}
                    width={24}
                    height={24}
                    alt=""
                    className="default-icon"
                  />
                  <Image
                    src={ProfileIconSelected}
                    width={24}
                    height={24}
                    alt=""
                    className="hover-icon"
                  />
                  {<span className="navbar-text">Profile</span>}
                </Link>
              </div>
              <div
                className={`navbar-footer-profile-container d-flex gap-8 cursor-ptr`}
                onClick={() => {
                  setIsNavCollapse(false);
                }}
              >
                <div
                  onClick={() => {
                    if (isTokenValid(token)) {
                      setIsOpenSignOutPopup(true);
                    } else {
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
                    }
                  }}
                  className="navbar-bottom-link-div w-100 navbar-data-link-div"
                >
                  <Image
                    src={logoutIcon}
                    width={24}
                    height={24}
                    alt=""
                    className="default-icon"
                  />
                  <Image
                    src={logoutHoverIcon}
                    width={24}
                    height={24}
                    alt=""
                    className="hover-icon"
                  />
                  <span className="navbar-bottom-signout navbar-text">
                    Sign out
                  </span>
                </div>
              </div>
            </div>
            <div className="navbar-footer-gap-container"></div>
            <div
              className="navbar-collapse "
              onClick={() => {
                setIsNavCollapse((prev) => !prev);
              }}
            >
              <button className="cursor-ptr">
                <span className="collapse-text  navbar-text">Collapse</span>
                <Image
                  src={isNavCollapse ? collapseIconRight : collapseIconLeft}
                  width={24}
                  height={24}
                  alt=""
                />
              </button>
            </div>
            <div className="navbar-collapse-mobile-view ">
              <button className="cursor-ptr">
                <Image
                  src={isNavCollapse ? collapseIconRight : collapseIconLeft}
                  width={24}
                  height={24}
                  alt=""
                />
                {isNavCollapse ? "" : <span>Close</span>}
              </button>
            </div>
          </div>
        </div>
        {isOpenSignOutPopup && (
          <ConfirmSignOutPopup
            open={isOpenSignOutPopup}
            setOpen={setIsOpenSignOutPopup}
          />
        )}
      </>
    )
  );
};

export default Navbar;

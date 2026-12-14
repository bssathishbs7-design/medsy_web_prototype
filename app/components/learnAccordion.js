"use client";

import React, { useEffect, useRef, useState } from "react";
import "../styles/scss/components/learnAccordion.scss";
// import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import arrowIconUnselected from "../../public/assests/svg/arrowIconUnSelect.svg";
import arrowIconSelected from "../../public/assests/svg/arrowIconSelect.svg";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import Typography from "@mui/material/Typography";
import { usePathname, useRouter } from "next/navigation";
import getNavbarDataApi from "../helper/apicalls/navbar";
import Cookies from "js-cookie";

const Accordion = dynamic(() => import("@mui/material/Accordion"));
const AccordionSummary = dynamic(() =>
  import("@mui/material/AccordionSummary")
);
const AccordionDetails = dynamic(() =>
  import("@mui/material/AccordionDetails")
);
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
const NavToolTip = dynamic(() => import("./navToolTip"), { ssr: false });

const LearnAccordion = ({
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
  const [formattedLinks, setformattedLinks] = useState([]);
  const [navData, setnavData] = useState([]);
  const [token, settoken] = useState("");
  const [activekeys, setactivekeys] = useState([]);
  const router = useRouter();
  const [hit, setHit] = useState(false);
  const [currentnames, setCurrentNames] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [modalContent, setModalContent] = useState(null);
  const institution = localStorage.getItem("institution");

  const cookieCourse = Cookies.get("course");
  let courseKey = cookieCourse ? cookieCourse : pathnames[2];

  useEffect(() => {
    if (typeof window !== "undefined") {
      const currentNames = localStorage.getItem("currentnames");

      if (currentNames) {
        setCurrentNames(JSON?.parse(currentNames));
      }
    }
  }, [typeof window !== "undefined" && localStorage.getItem("currentnames")]);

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
          setformattedLinks(formattedLinks[0]?.section);
          localStorage.setItem("courseName", data?.name);
        }
      }
    } catch (err) {
      console.log(err);
    }
  };

  // useEffect(() => {
  //   !navData?.length && courseKey && getNavbarData();
  // }, [hit, courseKey]);

  const getCurrentAccordionLabel = () => {
    if (currentnames && currentnames.length > 0) {
      return currentnames[currentnames.length - 1];
    }
    return formattedLinks[0]?.name;
  };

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

  const handleChildChange = (panel, name) => (event, newExpanded) => {
    setClickedChildOptions(newExpanded ? panel : false);
    if (currentnames[0] === name) {
      setCurrentNames((prev) => {
        const updated = [...prev];
        updated[0] = name + " ";
        return updated;
      });
    } else {
      setCurrentNames((prev) => {
        const updated = [...prev];
        updated[0] = name;
        return updated;
      });
    }
  };

  const handleGrandChildChange =
    (panel, depth, name) => (event, isExpanded) => {
      setExpandedGrandChildKeys((prev) => {
        const newSet = new Set(prev);
        if (isExpanded) {
          newSet.add(panel);
        } else {
          newSet.delete(panel);
        }
        return newSet;
      });
      if (currentnames[depth - 1] === name) {
        setCurrentNames((prev) => {
          const updated = [...prev];
          updated[depth - 1] = name + " ";
          return updated;
        });
      } else {
        setCurrentNames((prev) => {
          const updated = [...prev];
          updated[depth - 1] = name;
          return updated;
        });
      }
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
              onChange={handleGrandChildChange(item?.key, depth, item?.name)}
              expanded={
                expandedGrandChildKeys.has(item?.key) ||
                currentnames[depth - 1] === item?.name
              }>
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
    if (pathnames?.length == 1 && pathnames[0] == "learn") {
      const url = `/learn/${cookieCourse ? cookieCourse : pathnames[2]}`;
      router.push(url);
    }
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
    pathnames?.length == 1 &&
      pathnames[0] == "learn" &&
      router.push(`/${institution}/learn/${cookieCourse}`);
  }, []);

  return (
    <>
      {formattedLinks?.length > 0 &&
        formattedLinks.map((item, key) => (
          <div
            className={`navbar-body-cont breadcrumps-mobile-view-content`}
            key={key}>
            <Accordion
              className="accordian"
              expanded={clickedOptions === item.key}
              onChange={handleChange(item.key)}>
              <AccordionSummary
                className="selected-accordian"
                onClick={() => {
                  setclickedOptions(item.key);
                  setModalContent(item);
                  setOpenModal(true);
                }}
                style={{
                  backgroundColor: pathnames.includes(item?.key)
                    ? "#F4FFF6"
                    : "var(--commonContainerBackground)",
                  borderRadius: "8px",
                  border: "1px solid var(--secondaryBorderColor)",
                }}
                expandIcon={
                  item?.section?.length > 0 && !isNavCollapse ? (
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
                  ) : (
                    ""
                  )
                }
                aria-controls="panel1-content"
                id="panel1-header">
                <div className={`main-learn-cont`}>
                  {!isNavCollapse && (
                    <Typography
                      style={{
                        color: "var(--learnDropdownTextColor)",
                        fontWeight: path.includes(item.key) ? "500" : "400",
                      }}
                      onClick={() => handleColor(item.key)}
                      className="accordian-main-name">
                      {getCurrentAccordionLabel()}
                    </Typography>
                  )}
                </div>
              </AccordionSummary>
            </Accordion>
          </div>
        ))}
      <Modal
        open={openModal}
        onClose={() => setOpenModal(false)}
        slotProps={{
          backdrop: {
            style: {
              backgroundColor: "rgba(0, 0, 0, 0)",
            },
          },
        }}>
        <Box
          sx={{
            width: "100%",
            maxWidth: 600,
            bgcolor: "var(--commonContainerBackground)",
            p: 3,
            borderRadius: 2,
            margin: "auto",
            mt: 16,
            maxHeight: "90vh",
            minHeight: "90vh",
            overflowY: "auto",
            position: "relative",
          }}
          className="learn-model-wrapper">
          {modalContent?.section?.map((val, ind) => {
            const currenheirarchy = [modalContent.key, val.key];
            const isActive =
              Array.isArray(activekeys) && activekeys.includes(val.key);

            return (
              <Accordion
                className="accordian"
                key={ind}
                expanded={
                  clickedChildOptions === val?.key ||
                  currentnames[0] === val?.name
                }
                onChange={handleChildChange(val.key, val?.name)}>
                <AccordionSummary
                  expandIcon={
                    val?.section?.length > 0 ? (
                      <ExpandMoreIcon
                        sx={{
                          width: "16px",
                          height: "16px",
                          color:
                            clickedChildOptions === val.key
                              ? "var(--greenText)"
                              : "var(--commonBlackTextColor)",
                        }}
                      />
                    ) : (
                      ""
                    )
                  }
                  aria-controls="panel1-content"
                  id="panel1-header">
                  <div className="learn-cont">
                    <Image
                      src={isActive ? arrowIconSelected : arrowIconUnselected}
                      width={12}
                      height={12}
                      alt=""
                    />
                    <NavToolTip
                      link={val.link}
                      handleColor={handleColor}
                      activekeys={activekeys}
                      path={path}
                      valkey={val.key}
                      itemkey={val.key}
                      name={val.name}
                      currenheirarchy={currenheirarchy}
                      isActive={isActive}
                    />
                  </div>
                </AccordionSummary>
                <AccordionDetails>
                  {val?.section?.length > 0 &&
                    renderSubmenus(val?.section, 2, currenheirarchy)}
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Box>
      </Modal>
    </>
  );
};

export default LearnAccordion;

import { Tooltip, tooltipClasses } from "@mui/material";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { styled } from "@mui/system";
import zIndex from "@mui/material/styles/zIndex";

const LightTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: "white",
    color: "var(--commonBlackTextColor)",
    fontSize: 11,
    fontWeight: 500,
    lineHeight: "16px",
    letterSpacing: "0.5px",
    boxShadow:
      "0px 1px 2px 0px #2b2b2b12, 0px 3px 3px 0px #2b2b2b0f, 0px 7px 4px 0px #2b2b2b0a, 0px 13px 5px 0px #2b2b2b03, 0px 20px 6px 0px #2b2b2b00",
  },
}));

const NavToolTip = ({
  name,
  link,
  valkey,
  itemkey,
  activekeys,
  path,
  handleColor,
  currenheirarchy,
  isActive,
  setexpanded,
  setburgerState,
}) => {
  const elementRef = useRef();
  const [isOverflow, setisOverflow] = useState(false);

  const checkOverflow = () => {
    if (elementRef.current) {
      setisOverflow(
        elementRef.current.scrollHeight > elementRef.current.clientHeight
      );
    }
  };

  useEffect(() => {
    checkOverflow();
  }, [isOverflow, path, elementRef.current, name]);

  return (
    <LightTooltip title={isOverflow ? name : ""}>
      <Link
        href={link}
        onClick={() => {
          handleColor(currenheirarchy ? currenheirarchy : valkey);
          if (window.innerWidth <= 768 && setburgerState) {
            setburgerState(false);
          }
        }}
        style={
          isActive
            ? {
                color:
                  isActive || path.includes(itemkey)
                    ? "var(--navbarSelectedOptionTextColor)"
                    : "var(--popNormalTextColor)",
                fontWeight: isActive || path.includes(itemkey) ? "600" : "400",
                // zIndex: 10000,
              }
            : {
                color:
                  activekeys?.includes(valkey) || path.includes(itemkey)
                    ? "var(--navbarSelectedOptionTextColor)"
                    : "var(--popNormalTextColor)",
                fontWeight:
                  activekeys?.includes(itemkey) || path.includes(itemkey)
                    ? "600"
                    : "400",
                // zIndex: 10000,
              }
        }
        ref={elementRef}
      >
        {name}
      </Link>
    </LightTooltip>
  );
};

export default NavToolTip;

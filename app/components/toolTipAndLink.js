"use client";
import { Tooltip, tooltipClasses } from "@mui/material";
import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { styled } from "@mui/system";

const LightTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: "white",
    color: "var(--sortFilterTextColor)",
    fontSize: 11,
    fontWeight: 500,
    lineHeight: "16px",
    letterSpacing: "0.5px",
    boxShadow:
      "0px 1px 2px 0px #2b2b2b12, 0px 3px 3px 0px #2b2b2b0f, 0px 7px 4px 0px #2b2b2b0a, 0px 13px 5px 0px #2b2b2b03, 0px 20px 6px 0px #2b2b2b00",
  },
}));

const ToolTipAndLink = ({
  value,
  zIndex,
  isGrid,
  twoline,
  isWidthBasedOverflow,
}) => {
  const elementRef = useRef(null);
  const [isOverflow, setIsOverflow] = useState(false);
  const path = usePathname();

  const checkOverflow = () => {
    if (elementRef.current) {
      const element = elementRef.current;
      let isOverflowing =
        element.scrollWidth > element.clientWidth ||
        element.scrollHeight > element.clientHeight;
      if (isWidthBasedOverflow) {
        isOverflowing = element.scrollWidth > element.clientWidth;
      } else {
        isOverflowing =
          element.scrollWidth > element.clientWidth ||
          element.scrollHeight > element.clientHeight;
      }

      setIsOverflow(isOverflowing);
    }
  };

  useEffect(() => {
    checkOverflow();
    window.addEventListener("resize", checkOverflow);

    return () => {
      window.removeEventListener("resize", checkOverflow);
    };
  }, [isGrid]);

  return (
    <>
      <LightTooltip
        className="common-tooltip"
        title={isOverflow ? value : ""}
        style={{ zIndex: zIndex || 10 }}
      >
        <span
          className={`cursor-ptr ${
            path && path.includes("blog") ? "title-para cursor-ptr" : ""
          }`}
          ref={elementRef}
          style={{
            display: twoline ? "-webkit-box" : "inline-block",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: twoline ? "normal" : "nowrap",
            WebkitLineClamp: twoline ? 2 : undefined,
            WebkitBoxOrient: twoline ? "vertical" : undefined,
            maxWidth: "100%",
            verticalAlign: "bottom",
          }}
        >
          {value}
        </span>
      </LightTooltip>
    </>
  );
};

export default ToolTipAndLink;

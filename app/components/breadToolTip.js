import { Tooltip, tooltipClasses } from "@mui/material";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { styled } from '@mui/material/styles';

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

const BreadToolTip = ({
  value,
  setExpanded,
  currentName,
  currentLink,
  breadlinks,
}) => {
  const elementRef = useRef(null);
  const [isOverflow, setisOverflow] = useState(false);
  const path = usePathname();

  let val =
    currentName?.length > 0 ? currentName : value && Object.values(value)[0];
  let link = currentLink?.length > 0 ? null : breadlinks;

  const checkOverflow = () => {
    if (elementRef.current) {
      setisOverflow(
        elementRef.current.scrollWidth > elementRef.current.clientWidth
      );
    }
  };

  useEffect(() => {
    checkOverflow();
  }, [elementRef.current]);

  return (
    <>
      <LightTooltip title={isOverflow ? val : ""} placement="left">
        {path && path.includes("report") ? (
          <p
            ref={elementRef}
            onClick={() =>
              setExpanded != undefined && setExpanded((prev) => !prev)
            }>
            {val}
          </p>
        ) : (
          <Link
            href={link === null ? "" : `${link}`}
            ref={elementRef}
            onClick={() =>
              setExpanded != undefined && setExpanded((prev) => !prev)
            }>
            {val}
          </Link>
        )}
      </LightTooltip>
    </>
  );
};

export default BreadToolTip;

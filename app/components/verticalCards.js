"use client";
import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
const Card = dynamic(() => import("./card"));
import { getComponentCompletionStatus } from "../helper/apicalls/common/componentCompletion";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
import { isTokenValid } from "../commonFunction/commonFunction";

const VerticalCards = ({
  data,
  isCollapse,
  isGrid,
  componentSel,
  componentCompletionCount,
}) => {
  const path = usePathname();
  const pathnames = path.split("/").filter((v) => v != "");
  const [subcomponentCompletionCount, setsubcomponentCompletionCount] =
    useState([]);
  const token = Cookies.get("token");

  const getCompletionStatus = async () => {
    if (isTokenValid(token)) {
      try {
        const res = await getComponentCompletionStatus(
          pathnames[pathnames?.length - 1],
          "year",
          token,
          pathnames[3]
        );
        const data = await res.json();
        const finalData = Array.isArray(data) ? data[0] : data;

        setsubcomponentCompletionCount(finalData?.completed);
      } catch (error) {
        console.log(error);
      }
    }
  };

  useEffect(() => {
    pathnames?.length == 4 && getCompletionStatus();
  }, []);

  return (
    <Card
      data={data}
      isCollapse={isCollapse}
      isGrid={isGrid}
      componentSel={componentSel}
      componentCompletionCount={
        pathnames?.length == 4
          ? subcomponentCompletionCount
          : componentCompletionCount
      }
    />
  );
};

export default VerticalCards;

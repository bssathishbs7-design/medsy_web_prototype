import React from "react";
import dynamic from "next/dynamic";
import { cookies } from "next/headers";
const Loader = dynamic(() => import("../../../loading"));
import getTimeSpentData from "../../../helper/apicalls/components/timespent";
const AnalyticsWrapper = dynamic(() =>
  import("../../../components/analyticsWrapper")
);

import "../../../styles/scss/analytics.scss";

let isLoading = false;
const getTimeSpentDatas = async (token, courseid) => {
  isLoading = true;
  try {
    const res = await getTimeSpentData(token, courseid);
    isLoading = false;
    return res.json();
  } catch (error) {
    return error;
  }
};

const page = async () => {
  const cookieStore = await cookies();
  const token = cookieStore?.get("token")?.value;
  const courseId = cookieStore?.get("course")?.value;
  const analyticsData = await getTimeSpentDatas(token, courseId);

  return (
    <>
      <div className="analytics-page-main-wrapper">
        <AnalyticsWrapper token={token} courseId={courseId} />
      </div>
      {isLoading && <Loader />}
    </>
  );
};

export default page;

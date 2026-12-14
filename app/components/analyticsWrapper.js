"use client";
import React, { useEffect, useState } from "react";
import YearSwitch from "./yearSwitch";
import dynamic from "next/dynamic";
const LoginIndicationPopUp = dynamic(() => import("./loginIndicationPopUp"), {
  ssr: false,
});
const InsightsAndRecommendations = dynamic(
  () => import("./analyticsInsights&Recommendation"),
  { ssr: false }
);
const ExamPreparation = dynamic(() => import("./analyticsExamPreapration"));
import "../styles/scss/analytics.scss";
const TopicEngagement = dynamic(() => import("./topicEngagement"));
import getAnalytics from "../helper/apicalls/analytics";
import Loader from "../loading";

const ActivityDate = dynamic(() => import("./activityDate"));
const ProgressionScore = dynamic(() => import("./progressionScore"));
const OverallScore = dynamic(() => import("./overallScore"));
const YearOverview = dynamic(() => import("./yearOverview"));
const TotalTimeSpent = dynamic(() => import("./totalTimeSpent"));
const EngagementScore = dynamic(() => import("./engagementScore"));

const AnalyticsWrapper = ({ token, courseId }) => {
  const [analyticsData, setAnalyticsData] = useState([]);
  const [isLoading, setisLoading] = useState(false);
  const [selectedYear, setSelectedYear] = useState("");
  const getAnalyticsData = async () => {
    setisLoading(true);
    try {
      const res = await getAnalytics(token, selectedYear);
      const data = await res.json();
      setAnalyticsData(data);
      console.log();
    } catch (error) {
      return error;
    } finally {
      setisLoading(false);
    }
  };

  useEffect(() => {
    getAnalyticsData();
  }, [selectedYear]);

  return isLoading ? (
    <>
      {" "}
      <Loader />
    </>
  ) : (
    <div>
      {!token && <LoginIndicationPopUp openLoginIndicationPopup={true} />}
      <YearSwitch
        years={analyticsData?.years}
        value={analyticsData?.selected_year}
        onChange={setSelectedYear}
      />
      <div className="analytics-wrapper-sub d-flex gap-8">
        {/* <TopicEngagement
          data={analyticsData ? analyticsData?.topic_engagement : []}
        /> */}

        <TotalTimeSpent
          data={analyticsData?.weekdays}
          totalTime={analyticsData?.total_time}
          subject={analyticsData?.subject_time}
        />
        {/* <OverallScore masteryScore={analyticsData?.mastery_score?.mcq} /> */}
        {/* <TopicEngagement data={analyticsData?.topic_engagement} /> */}
        <ActivityDate
          data={analyticsData?.streak?.dates}
          Activestreak={analyticsData?.streak?.max_streak}
        />
      </div>
      <div className="analytics-wrapper-sub d-flex gap-8">
        {/* <TopicEngagement data={analyticsData?.topic_engagement} /> */}

        {/* <OverallScore masteryScore={analyticsData?.mastery_score?.mcq} /> */}
        {/* <ProgressionScore
          masteryScore={analyticsData?.mastery_score?.test_series}
        /> */}
      </div>
      <div className="total-time-spent-charts-container d-flex gap-8">
        <ProgressionScore
          masteryScore={analyticsData?.mastery_score?.test_series}
        />
        {analyticsData?.Engagement_status?.length > 0 && (
          <EngagementScore
            data={analyticsData?.Engagement_status || []}
            subject={analyticsData?.Engagement_status_subject}
          />
        )}
      </div>
      <div className="analytics-year-container d-flex gap-16 w-100">
        <YearOverview data={analyticsData?.Year_Level_Overview || []} />
      </div>
      {/* <div className='analytics-insights-main-container'>
        <InsightsAndRecommendations />
      </div>
      <div className='analytics-exam-preparation-main-container'>
        <ExamPreparation />
      </div> */}
    </div>
  );
};

export default AnalyticsWrapper;

"use client";

import React, { useEffect, useState } from "react";
import YearSwitch from "../../../components/yearSwitch";
import dynamic from "next/dynamic";
import "../../../styles/scss/dashboard.scss";

const StageFlowCards = dynamic(
  () => import("../../../components/stageFlowCards"),
  { ssr: false },
);
const EngagementScore = dynamic(
  () => import("../../../components/engagementScore"),
  { ssr: false },
);
const ProgressionScore = dynamic(
  () => import("../../../components/progressionScore"),
  { ssr: false },
);
const OverallScore = dynamic(() => import("../../../components/overallScore"), {
  ssr: false,
});
const YearOverview = dynamic(() => import("../../../components/yearOverview"), {
  ssr: false,
});
const PredictionAndFeedback = dynamic(
  () => import("../../../components/predictionAndFeedback"),
  { ssr: false },
);
const CourseCompletion = dynamic(
  () => import("../../../components/courseCompletion"),
  { ssr: false },
);
const PageContentList = dynamic(
  () => import("../../../components/pageContentList"),
  { ssr: false },
);
const ActiveRecallTracking = dynamic(
  () => import("../../../components/activeRecallTracking"),
  { ssr: false },
);
const TotalTimeSpent = dynamic(
  () => import("../../../components/totalTimeSpent"),
  { ssr: false },
);
const LoginIndicationPopUp = dynamic(
  () => import("../../../components/loginIndicationPopUp"),
  { ssr: false },
);
const CtcCardComponents = dynamic(
  () => import("../../../components/ctcCardComponents"),
  { ssr: false },
);

const AdaptiveLearningCard = dynamic(
  () => import("../../../components/adaptiveLearningCard"),
  { ssr: false },
);

const AddedAcountsDetails = dynamic(
  () => import("../../../components/addedAccountsDetailsPopup"),
  { ssr: false },
);

const Loader = dynamic(() => import("../../../loading"), { ssr: false });
import {
  getDashboardData,
  findUserPhoneNumber,
} from "../../../helper/apicalls/dashboard";
import Cookies from "js-cookie";

const Page = () => {
  const [dashboardData, setdashboardData] = useState([]);
  const [selectedYear, setSelectedYear] = useState("");
  const [token, settoken] = useState("");
  const [course, setCourse] = useState("");
  const [loading, setLoading] = useState(true);
  const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
    useState(false);
  const [checkingPhone, setCheckingPhone] = useState(true);
  const [showPhonePopup, setShowPhonePopup] = useState(false);
  const [dashboardLinkMandatory, setDashboardLinkMandatory] = useState(false);

  useEffect(() => {
    const checkPhone = async () => {
      if (!token) return;

      try {
        const res = await findUserPhoneNumber(token);
        const data = await res.json();

        if (data?.phone_exist === false) {
          setDashboardLinkMandatory(true);
          setShowPhonePopup(true);
        } else {
          setCheckingPhone(false);
        }
      } catch (err) {
        console.error("Phone check failed", err);
      }
    };

    checkPhone();
  }, [token]);

  useEffect(() => {
    if (token && course && !checkingPhone && !showPhonePopup) {
      getDashBoardDatas(token);
    }
  }, [token, course, checkingPhone, showPhonePopup]);

  const data = [
    {
      total_count: 122323,
      name: "Total Mcq",
    },
    {
      total_count: 122323,
      name: "Total Mcq",
    },
  ];

  const getDashBoardDatas = async (token) => {
    try {
      if (!token) {
        setOpenLoginIndicationPopup(true);
        return;
      }
      const res = await getDashboardData(token, selectedYear);
      const data = await res.json();
      setdashboardData(data);
      setLoading(false);
    } catch (error) {
      console.log(error);
      setdashboardData([]);
    }
  };

  const getCookies = async () => {
    settoken(Cookies.get("token"));
    setCourse(Cookies.get("course"));
  };
  useEffect(() => {
    if (token && course) {
      getDashBoardDatas(token);
    }
  }, [token, course, selectedYear]);
  useEffect(() => {
    getCookies();
  }, [Cookies]);

  if (!loading && dashboardData.length === 0) {
    return (
      <div
        className="no-data-message d-flex-al"
        style={{ width: "100%", height: "90vh", justifyContent: "center" }}
      >
        No dashboard data available.
      </div>
    );
  }

  return loading ? (
    <Loader />
  ) : (
    <div className="dashboard-main-container d-flex-col">
      {openLoginIndicationPopup && (
        <LoginIndicationPopUp
          openLoginIndicationPopup={openLoginIndicationPopup}
          setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
        />
      )}
      {/* <TimeSpendCards dashboardData={dashboardData} /> */}
      {/* <div className='upcoming-progress-container d-flex gap-16'>
    <UpcomingCards dashboardData={dashboardData} />
    <Progress dashboardData={dashboardData} />
  </div> */}

      <YearSwitch
        years={dashboardData[0]?.years}
        value={dashboardData[0]?.selected_year}
        onChange={setSelectedYear}
      />
      <div className="dashboard-top-cards-container">
        <div className="mcq-cards-container">
          {dashboardData[0]?.exam_count?.map((data, index) => (
            <div className="left-side-cards-wrapper" key={index}>
              <CtcCardComponents data={data} />
            </div>
          ))}
        </div>
        <div className="test-series-cards-container">
          {dashboardData[0]?.total_test_series_count?.map((data, index) => (
            <div className="right-side-cards-wrapper" key={index}>
              <CtcCardComponents data={data} />
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-sub-container mastery-score-page d-flex gap-16 w-100">
        {/* <ProgressionScore dashboard={dashboardData[0].overall_mcq} /> */}
        <OverallScore
          masteryScore={dashboardData[0]?.subject_mastery}
          overallMastery={dashboardData[0]?.overall_mastery}
        />
        <AdaptiveLearningCard
          adaptiveLearningCount={dashboardData[0]?.adaptive_learning_count}
          activeRecallData={dashboardData[0]?.active_recall_count}
        />
        {/* <OverallMasteryScore
              dashboard={dashboardData[0].overall_testseries}
            /> */}
      </div>

      {dashboardData[0] && (
        <>
          <div className="dashboard-sub-container d-flex gap-16 w-100">
            <StageFlowCards
              dashboardData={dashboardData[0]?.continue_learning}
            />
            <CourseCompletion
              OverallScore={dashboardData[0]?.progress}
              data={dashboardData[0]?.subject_analysis}
            />
          </div>

          {/* <div className="dashboard-sub-container d-flex gap-16 w-100">
            <PageContentList
              data={dashboardData[0].Weekdays}
              totalTime={dashboardData[0].total_time}
              subject={dashboardData[0].subject_total_learn_count}
              overAllData={dashboardData[0].total_learn_count}
              dropdownContentData={dashboardData[0].subject_total_learn_count}
            />

            <ActiveRecallTracking
              activeRecallData={dashboardData[0]?.active_recall}
            />
          </div> */}

          {/* move to analytics */}
          {/* <div className="dashboard-sub-container d-flex gap-16 w-100"> */}
          {/* <TopicEngagement data={dashboardData[0]?.Topic_Engagement} /> */}
          {/* <TotalTimeSpent
              data={dashboardData[0].Weekdays}
              totalTime={dashboardData[0].total_time}
              subject={dashboardData[0].subject_time}
            />
            <EngagementScore
              data={dashboardData[0].Engagement_status}
              subject={dashboardData[0].Engagement_status_subject}
            /> */}
          {/* </div> */}

          {/* <div className='dashboard-sub-container d-flex gap-16 w-100'>
        <ActiveRecallTracking />
        <ActivityDate
          data={dashboardData[0]?.active_dates}
          Activestreak={dashboardData[0]?.Activestreak}
        />
      </div> */}

          {/* move to analytics */}

          {/* <div className='dashboard-sub-container d-flex gap-16 w-100'>
        <MasteryRadarChart />
        <EngagementIndex />
      </div> */}

          {/* move to analytics */}
          {/* <div className="dashboard-sub-container d-flex gap-16 w-100">
            <YearOverview data={dashboardData[0].Year_Level_Overview} />
          </div> */}

          {/* <div className="dashboard-sub-container d-flex gap-16 w-100">
            <PredictionAndFeedback />
          </div> */}
        </>
      )}
      {showPhonePopup && (
        <AddedAcountsDetails
          open={showPhonePopup}
          setOpen={setShowPhonePopup}
          itemValue={"whatsapp"}
          linkMandatory={true}
          setDashboardLinkMandatory={setDashboardLinkMandatory}
          dashboardLinkMandatory={dashboardLinkMandatory}
          // handleRefresh={handleRefresh}
        />
      )}
    </div>
  );
};

export default Page;

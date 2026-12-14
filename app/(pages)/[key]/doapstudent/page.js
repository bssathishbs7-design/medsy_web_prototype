"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";

import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import "../../../styles/scss/doapStudent.scss";
import DoapImageActivity from "../../../components/doapstudent/DoapImageActivity";
import DoapInterpretationActivity from "../../../components/doapstudent/DoapInterpretationActivity";
import Ospe from "../../../components/doapstudent/ospe";
import Osce from "../../../components/doapstudent/osce";
import SkillAssessmentPopup from "../../../components/doapstudent/skillassessmentpopup";
import getDoapActivities from "../../../helper/apicalls/components/doap";
import Cookies from "js-cookie";

const Loader = dynamic(() => import("../../../../app/loading.js"));

const tabs = ["Dashboard", "My DOAP Activity", "Progress Tracking"];

const Page = () => {
  const [activeTab, setActiveTab] = useState("My DOAP Activity");
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isNavigatingBack, setIsNavigatingBack] = useState(false);
  const [openRulesPopup, setOpenRulesPopup] = useState(false);
  const [rulesActivity, setRulesActivity] = useState(null);

  const router = useRouter();
  const pathname = usePathname();
  const token = Cookies.get("token");
  const searchParams = useSearchParams();
  const activityId = searchParams.get("activityId");
  const activityType = searchParams.get("type");
  const isActivityMode = Boolean(activityType);

  const fetchActivities = useCallback(
    async (showLoader = true) => {
      if (!token) {
        setActivities([]);
        setLoading(false);
        return;
      }
      try {
        if (showLoader) setLoading(true);
        const response = await getDoapActivities(token);
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          setActivities([]);
          if (showLoader) setLoading(false);
          return;
        }

        if (data?.data) {
          setActivities(data.data);
        } else if (Array.isArray(data)) {
          setActivities(data);
        } else {
          setActivities([]);
        }

        if (showLoader) setLoading(false);
      } catch (error) {
        console.error("Error fetching activities:", error);
        setActivities([]);
        if (showLoader) setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities, refreshKey]);

  const prevActivityIdRef = useRef(null);
  useEffect(() => {
    const prev = prevActivityIdRef.current;
    prevActivityIdRef.current = activityId;
    if (prev && !activityId && !activityType) {
      setRefreshKey((k) => k + 1);
      setIsNavigatingBack(true);
      const t = setTimeout(() => setIsNavigatingBack(false), 100);
      return () => clearTimeout(t);
    }
  }, [activityId, activityType]);

  const searchQueryKey = searchParams.toString();
  useEffect(() => {
    const params = new URLSearchParams(searchQueryKey);
    const refreshFlag = params.get("refresh");
    const ts = params.get("t");
    if (refreshFlag === "true" || ts) {
      params.delete("refresh");
      params.delete("t");
      const newUrl = `${pathname}${params.toString() ? `?${params.toString()}` : ""}`;
      router.replace(newUrl, { scroll: false });
      setRefreshKey((prev) => prev + 1);
    }
  }, [searchQueryKey, pathname, router]);

  const missingActivityRefreshRef = useRef(false);
  useEffect(() => {
    if (activityId && activities.length > 0) {
      const activity = activities.find(
        (a) => a.activity_id === activityId || a.id === activityId
      );
      setSelectedActivity(activity || null);

      if (!activity && !missingActivityRefreshRef.current) {
        missingActivityRefreshRef.current = true;
        setRefreshKey((prev) => prev + 1);
      }
      if (activity) {
        missingActivityRefreshRef.current = false;
      }
    } else if (!activityId) {
      setSelectedActivity(null);
      missingActivityRefreshRef.current = false;
    }
  }, [activityId, activities]);

  useEffect(() => {
    console.log("Current state:", {
      activities: activities.length,
      selectedActivity: selectedActivity?.activity_name,
      activityId,
      activityType,
      refreshKey,
      isNavigatingBack,
    });
  }, [
    activities,
    selectedActivity,
    activityId,
    activityType,
    refreshKey,
    isNavigatingBack,
  ]);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const mainContainer = document.querySelector(".main-container");
    const innerMainContainer = document.querySelector(".inner-main-container");

    if (isActivityMode) {
      mainContainer?.classList.add("doap-activity-mode");
      innerMainContainer?.classList.add("chrome-hidden");
    } else {
      mainContainer?.classList.remove("doap-activity-mode");
      innerMainContainer?.classList.remove("chrome-hidden");
    }

    return () => {
      mainContainer?.classList.remove("doap-activity-mode");
      innerMainContainer?.classList.remove("chrome-hidden");
    };
  }, [isActivityMode]);

  const handleOpenActivity = (activity) => {
    if (!activity) return;

    const activityId = activity.activity_id || activity.id;
    const type = String(activity.activity_type || "")
      .toLowerCase()
      .trim();

    const timestamp = Date.now();
    router.push(
      `${pathname}?activityId=${activityId}&type=${type}&t=${timestamp}`
    );
  };

  const handleOpenRulesForActivity = (activity) => {
    setRulesActivity(activity || null);
    setOpenRulesPopup(true);
  };

  const handleStartActivityFromRules = () => {
    if (!rulesActivity) {
      setOpenRulesPopup(false);
      return;
    }
    setOpenRulesPopup(false);

    const rawType = String(rulesActivity?.activity_type || "")
      .toLowerCase()
      .trim();
    const hasId = Boolean(rulesActivity?.activity_id || rulesActivity?.id);

    if (!hasId && (rawType === "ospe" || rawType === "osce")) {
      const timestamp = Date.now();
      router.push(`${pathname}?type=${rawType}&t=${timestamp}`);
      return;
    }

    handleOpenActivity(rulesActivity);
  };

  const handleBackToCards = () => {
    const timestamp = Date.now();
    router.push(`${pathname}?t=${timestamp}`);
  };

  const handleActivitySubmitSuccess = () => {
    console.log("Activity submitted successfully, refreshing data...");
    setRefreshKey((prev) => prev + 1);
  };

  const handleOpenOspeStaticCard = () => {
    setRulesActivity({ activity_type: "ospe", activity_name: "OSPE" });
    setOpenRulesPopup(true);
  };

  const handleOpenOsceStaticCard = () => {
    setRulesActivity({ activity_type: "osce", activity_name: "OSCE" });
    setOpenRulesPopup(true);
  };

  const getHeaderContent = () => {
    if (activeTab === "My DOAP Activity") {
      return {
        title: "My Competencies",
        subtitle: "View And Submit Evidence For Your Assigned Competencies",
      };
    }
    if (activeTab === "Progress Tracking") {
      return {
        title: "Progress Tracking",
        subtitle: "Track your completion and performance over time",
      };
    }
    return {
      title: "Dashboard Overview",
      subtitle: "Your DOAP Competency Assessment Summary",
    };
  };

  const { title, subtitle } = getHeaderContent();

  const formatDate = (dateString) => {
    if (!dateString) return "DD-MM-YYYY";
    const date = new Date(dateString);
    return date
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
      .replace(/\//g, "-");
  };

  const getActivityStatus = (activity) => {
    return "Start Activity";
  };

  const getAttemptNumber = (activity) => {
    const rawAttempt =
      activity?.attempt ??
      activity?.attempt_no ??
      activity?.attempt_number ??
      activity?.attempt_count ??
      activity?.attemptCount ??
      activity?.current_attempt ??
      activity?.currentAttempt ??
      activity?.attempts_count ??
      activity?.attemptsCount ??
      activity?.attempts;

    const attemptNumber = Number(rawAttempt);
    return Number.isFinite(attemptNumber) && attemptNumber > 0
      ? attemptNumber
      : 1;
  };

  if ((loading && activities.length === 0) || (isNavigatingBack && loading)) {
    return <Loader />;
  }

  return (
    <div className="doap-student-page">
      <div className="doap-student-card">
        {activityType === "ospe" ? (
          <Ospe
            activity={selectedActivity}
            onBack={handleBackToCards}
            onSubmitSuccess={handleActivitySubmitSuccess}
          />
        ) : activityType === "osce" ? (
          <Osce
            activity={selectedActivity}
            onBack={handleBackToCards}
            onSubmitSuccess={handleActivitySubmitSuccess}
          />
        ) : selectedActivity && activityType === "image" ? (
          <DoapImageActivity
            activity={selectedActivity}
            onBack={handleBackToCards}
            onSubmitSuccess={handleActivitySubmitSuccess}
          />
        ) : selectedActivity && activityType === "interpretation" ? (
          <DoapInterpretationActivity
            activity={selectedActivity}
            onBack={handleBackToCards}
            onSubmitSuccess={handleActivitySubmitSuccess}
          />
        ) : (
          <>
            <div className="doap-student-header">
              <div className="doap-header-row">
                <div className="doap-header-left">
                  <h1>{title}</h1>
                  <p>{subtitle}</p>
                </div>
                <div className="doap-header-right">
                  <div className="doap-student-tabs">
                    {tabs.map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        className={activeTab === tab ? "active" : ""}
                        onClick={() => {
                          setActiveTab(tab);
                          // Add timestamp when changing tabs
                          const timestamp = Date.now();
                          router.push(`${pathname}?t=${timestamp}`);
                        }}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {activeTab === "My DOAP Activity" && (
              <div className="doap-competency-grid">
                {activities.map((activity) => (
                  <article
                    className="doap-competency-card"
                    key={activity.activity_id || activity.id}
                  >
                    <div className="doap-competency-top">
                      <div className="doap-code-pill doap-code-pill--attempt">
                        Attempt : {getAttemptNumber(activity)}
                      </div>
                      {/* <div className="doap-code-pill">
                        {activity.competency_name?.split(" ")[0] || "N/A"}
                        <Image
                          src="/assests/svg/info.svg"
                          alt="Info"
                          width={14}
                          height={14}
                          className="doap-code-dot"
                        />
                      </div> */}
                      <div className="doap-type-wrap">
                        <span>DOAP Type :</span>
                        <div
                          className={`doap-type-pill ${activity.activity_type?.toLowerCase()}`}
                        >
                          {activity.activity_type}
                        </div>
                      </div>
                      {(activity.certifiable === true ||
                        activity.is_certified === true ||
                        activity.isCertifiable === true) && (
                        <span
                          className="doap-activity-cert-pill"
                          title="Certificate eligible"
                        >
                          <Image
                            src="/assests/svg/verified.svg"
                            alt=""
                            width={18}
                            height={18}
                          />
                        </span>
                      )}
                    </div>

                    <h3 title={activity.activity_name}>
                      {activity.activity_name?.length > 50
                        ? `${activity.activity_name.substring(0, 50)}...`
                        : activity.activity_name}
                    </h3>

                    <div className="doap-meta-row">
                      <span>
                        Subject :{" "}
                        <b>
                          {activity.doap_subject?.[0]?.name ||
                            activity.subject_name ||
                            "N/A"}
                        </b>
                      </span>
                      <span>
                        {activity.question_count || 0} items to assess
                      </span>
                    </div>

                    <div className="doap-footer-row">
                      <span>
                        Created on :{" "}
                        {formatDate(
                          activity.assigned_date || activity.created_at
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const status = getActivityStatus(activity);
                          if (status === "Start Activity") {
                            handleOpenRulesForActivity(activity);
                            return;
                          }
                          handleOpenActivity(activity);
                        }}
                        className={`status-${getActivityStatus(activity)
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {getActivityStatus(activity)}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {activeTab === "My DOAP Activity" &&
              activities.length === 0 &&
              !loading && (
                <div className="doap-no-activities">
                  <p>No activities found</p>
                </div>
              )}
          </>
        )}

        <SkillAssessmentPopup
          open={openRulesPopup}
          onClose={() => {
            setOpenRulesPopup(false);
            setRulesActivity(null);
          }}
          onStart={handleStartActivityFromRules}
        />
      </div>
    </div>
  );
};

export default Page;

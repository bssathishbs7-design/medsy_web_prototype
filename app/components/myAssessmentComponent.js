"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import "../styles/scss/components/myAssessmentComponent.scss";
import ExamInstructionsModal from "./examInstructionPopup";
import ExamPopup from "./examPopup";
import PreviewQuestionPaper from "./previewQuestionPaper";
import AnalyticsResultPage from "./analyticsResultPage";
import getAssessmentHeaderData, {
  getAssessmentByStatus,
  getAssessmentCountSeenApi,
} from "../helper/apicalls/components/assessment";
import Cookies from "js-cookie";
import ToolTipAndLink from "./toolTipAndLink";
import Loader from "../loading";
import { getStudentAuthToken } from "../commonFunction/commonFunction";

const ONLINE_PRACTICE_EXAM_STORAGE_KEY = "vx-online-practice-exam-assessment";
const ONLINE_PROCTORED_EXAM_STORAGE_KEY = "vx-online-proctored-exam-assessment";

const MyAssessmentComponent = () => {
  const [token, setToken] = useState(() => getStudentAuthToken());
  const [activeTab, setActiveTab] = useState("");
  const [isShowExamPopup, setIsShowExamPopup] = useState(false);
  const [isShowPreviewPage, setIsShowPreviewPage] = useState(false);
  const [previewAssessmentId, setPreviewAssessmentId] = useState(null);
  const [isShowViewAnalyticsPage, setIsShowViewAnalyticsPage] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const institution =
    typeof window !== "undefined"
      ? localStorage.getItem("institution") || "medsy"
      : "medsy";
  const [statsData, setStatsData] = useState([
    {
      key: "total",
      title: "Total Assessment",
      count: "00",
      icon: "/assests/svg/totalAssessmentIcon.svg",
      badge: null,
    },
    {
      key: "active",
      title: "New Assessment",
      count: "00",
      icon: "/assests/svg/newAssessmentIcon.svg",
      badge: null,
    },
    {
      key: "completed",
      title: "Completed Assessment",
      count: "00",
      icon: "/assests/svg/completedAssessmentIcon.svg",
      badge: null,
    },
    {
      key: "incompleted",
      title: "Incomplete Assessment",
      count: "00",
      icon: "/assests/svg/inCompletedAssessmentIcon.svg",
      badge: null,
    },
    {
      key: "result",
      title: "Results Publish",
      count: "00",
      icon: "/assests/svg/resultAssessmentIcon.svg",
      badge: null,
    },
  ]);
  const [assessments, setAssessments] = useState({
    active: [],
    completed: [],
    incompleted: [],
    result: [],
  });

  const [serverTimeOffset, setServerTimeOffset] = useState(0);
  const [currentServerTime, setCurrentServerTime] = useState(
    Math.floor(Date.now() / 1000)
  );
  const pollingTimerRef = useRef(null);
  const timeSyncRef = useRef(null);

  const handleTabClick = async (tabKey) => {
    const tabWithBadge = statsData.find(
      (stat) => stat.key === tabKey && stat.badge
    );

    if (tabWithBadge) {
      try {
        setIsLoading(true);
        await getAssessmentCountSeenApi(token, tabKey);
        getAssessmentHeaderDataFunc();
        setIsLoading(false);
      } catch (error) {
        console.log(error);
        setIsLoading(false);
      }
    }

    setActiveTab(tabKey);
  };

  function normalizeToUTC(dateString) {
    if (!dateString) return null;
    let clean = dateString.split(".")[0];
    if (!clean.endsWith("Z")) {
      clean = clean + "Z";
    }
    return new Date(clean);
  }

  function addMinutesToIso(dateString, minutesToAdd) {
    if (!dateString) return null;
    const d = normalizeToUTC(dateString);
    if (!d || Number.isNaN(d.getTime())) return null;
    const mins = Number(minutesToAdd);
    if (!Number.isFinite(mins)) return dateString;
    return new Date(d.getTime() + mins * 60 * 1000).toISOString().split(".")[0];
  }

  function minutesToDuration(totalMinutes) {
    if (!totalMinutes || totalMinutes <= 0) return "0 Minutes";
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    let result = "";
    if (hours > 0) {
      result += hours === 1 ? "1 Hour" : `${hours} Hours`;
    }
    if (minutes > 0) {
      if (result) result += " ";
      result += minutes === 1 ? "1 Minute" : `${minutes} Minutes`;
    }
    return result;
  }

  function getAssessmentStartTimeString(assessment) {
    if (!assessment) return null;
    if (assessment.start_time) return assessment.start_time;
    if (
      (assessment.descriptive_online_paper || assessment.mcq_online_paper) &&
      assessment.offline_start_time
    ) {
      return assessment.offline_start_time;
    }
    return null;
  }

  function normalizeToMinuteTimestamp(dateString) {
    if (!dateString) return null;
    const finalDateString = dateString.endsWith("Z")
      ? dateString
      : `${dateString}Z`;
    const d = new Date(finalDateString);
    if (Number.isNaN(d.getTime())) return null;
    d.setSeconds(0, 0);
    return Math.floor(d.getTime() / 1000);
  }

  function isAssessmentStartAllowedByMode(assessment) {
    if (!assessment) return false;
    return Boolean(
      assessment.descriptive_publish_type_online ||
        assessment.mcq_publish_type_online ||
        assessment.descriptive_online_paper ||
        assessment.mcq_online_paper
    );
  }

  function clearNewUiExamSessionStorage() {
    // Classic My Assessment uses legacy ExamPopup + /startAssessment.
    // Clearing these keys prevents the exam route from hijacking into New UI
    // pages that call /user/new-ui/start (AssessmentProgress only).
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.removeItem(ONLINE_PRACTICE_EXAM_STORAGE_KEY);
      window.sessionStorage.removeItem(ONLINE_PROCTORED_EXAM_STORAGE_KEY);
    } catch {
      // Best-effort cleanup.
    }
  }

  function getCheckingTime(assessment) {
    const testType = (assessment?.test_type || "").toLowerCase();

    const isMcqFullyOffline =
      testType === "mcq" &&
      !assessment?.mcq_publish_type_online &&
      !assessment?.mcq_online_paper;
    const isDescriptiveFullyOffline =
      testType === "descriptive" &&
      !assessment?.descriptive_publish_type_online &&
      !assessment?.descriptive_online_paper;
    const isHybridFullyOffline =
      testType === "hybrid" &&
      !assessment?.mcq_publish_type_online &&
      !assessment?.mcq_online_paper &&
      !assessment?.descriptive_publish_type_online &&
      !assessment?.descriptive_online_paper;

    if (isMcqFullyOffline || isDescriptiveFullyOffline || isHybridFullyOffline) {
      return "Offline Test";
    }

    const baseStartTime = getAssessmentStartTimeString(assessment);
    if (!baseStartTime) {
      return "Offline Test";
    }

    const descriptiveAvailable = Boolean(
      assessment?.descriptive_publish_type_online || assessment?.descriptive_online_paper
    );
    const shouldShowDescriptiveStartForHybridMcqOffline =
      testType === "hybrid" &&
      !assessment?.mcq_publish_type_online &&
      Number(assessment?.mcq_duration) > 0 &&
      descriptiveAvailable;

    const startTime = shouldShowDescriptiveStartForHybridMcqOffline
      ? addMinutesToIso(baseStartTime, assessment?.mcq_duration)
      : baseStartTime;

    if (!startTime) {
      return "Offline Test";
    }

    const startDate = new Date(
      startTime.endsWith("Z") ? startTime : startTime + "Z"
    );

    const now = new Date(currentServerTime * 1000);

    const start = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate()
    );

    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const diffDays = Math.round((start.getTime() - today.getTime()) / 86400000);

    if (diffDays === 0) {
      return startDate
        .toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
        .toUpperCase();
    }

    if (diffDays > 0) {
      return diffDays === 1 ? "1 Day to go" : `${diffDays} Days to go`;
    }

    return "Completed";
  }

  function canStartAssessment(dateString) {
    if (!dateString) return false;
    const startTimestamp = normalizeToMinuteTimestamp(dateString);
    if (!startTimestamp) return false;
    return currentServerTime >= startTimestamp;
  }

  const startTimeSync = useCallback((initialServerTime) => {
    if (timeSyncRef.current) {
      clearInterval(timeSyncRef.current);
    }

    const clientTimeAtSync = Math.floor(Date.now() / 1000);
    const offset = initialServerTime - clientTimeAtSync;
    setServerTimeOffset(offset);

    setCurrentServerTime(initialServerTime);

    timeSyncRef.current = setInterval(() => {
      setCurrentServerTime((prev) => prev + 1);
    }, 1000);
  }, []);

  const stopTimeSync = useCallback(() => {
    if (timeSyncRef.current) {
      clearInterval(timeSyncRef.current);
      timeSyncRef.current = null;
    }
  }, []);

  const updateAssessmentStartStatus = useCallback(() => {
    setAssessments((prev) => {
      const updatedAssessments = { ...prev };
      return updatedAssessments;
    });
  }, []);

  const startPolling = useCallback(() => {
    if (pollingTimerRef.current) {
      clearInterval(pollingTimerRef.current);
    }

    pollingTimerRef.current = setInterval(() => {
      updateAssessmentStartStatus();
    }, 1000);
  }, [updateAssessmentStartStatus]);

  const stopPolling = useCallback(() => {
    if (pollingTimerRef.current) {
      clearInterval(pollingTimerRef.current);
      pollingTimerRef.current = null;
    }
  }, []);

  const getAssessmentHeaderDataFunc = async () => {
    try {
      setIsLoading(true);
      const res = await getAssessmentHeaderData(token);
      setIsLoading(false);
      if (res?.status) {
        const { current = {}, new: newData = {} } = res.data;
        const totalCount = Object.values(current).reduce(
          (sum, value) => sum + value,
          0
        );
        setStatsData((prev) =>
          prev.map((item) => {
            if (item.key === "total") {
              return {
                ...item,
                count: String(totalCount).padStart(2, "0"),
                badge: null,
              };
            }
            return {
              ...item,
              count: String(current[item.key] ?? 0).padStart(2, "0"),
              badge: newData[item.key] > 0 ? String(newData[item.key]) : null,
            };
          })
        );
      }
    } catch (error) {
      console.log(error);
      setIsLoading(false);
    }
  };

  const getAssessmentByStatusFunc = async () => {
    try {
      setIsLoading(true);
      const res = await getAssessmentByStatus(token, activeTab, searchValue);
      setIsLoading(false);
      if (res?.data?.length > 0) {
        setAssessments((prev) => ({
          ...prev,
          [activeTab]: res.data,
        }));

        if (activeTab === "active" && res.data.length > 0) {
          const firstAssessment = res.data[0];
          if (firstAssessment.current_time) {
            startTimeSync(firstAssessment.current_time);
          }
        }
      } else {
        setAssessments((prev) => ({
          ...prev,
          [activeTab]: [],
        }));
      }
    } catch (error) {
      console.log(error);
      setIsLoading(false);
    }
  };

  function formatToDDMMYYYY(isoString) {
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  const getExamDateFunc = (a) => {
    const examDate = a?.start_time
      ? formatToDDMMYYYY(a.start_time)
      : formatToDDMMYYYY(a.offline_start_time) || "";
    return examDate;
  };

  const formatMonthYear = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("default", {
      month: "long",
      year: "numeric",
    });
  };

  const getCategoryName = (data) => {
    if (data && data.toLowerCase() === "internal") {
      return "Internal";
    } else if (data && data.toLowerCase() === "midterm") {
      return "Midterm";
    } else if (data && data.toLowerCase() === "final") {
      return "Final";
    } else {
      return "Viva";
    }
  };

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "assessmentCompleted" && e.newValue) {
        window.location.reload();
        localStorage.removeItem("assessmentCompleted");
      }
    };

    window.addEventListener("storage", handleStorageChange);

    const checkOnMount = () => {
      const completed = localStorage.getItem("assessmentCompleted");
      if (completed) {
        localStorage.removeItem("assessmentCompleted");
        window.location.reload();
      }
    };
    checkOnMount();

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  useEffect(() => {
    const auth = getStudentAuthToken();
    if (auth && !Cookies.get("token")) {
      Cookies.set("token", auth);
    }
    setToken(auth);
  }, []);

  useEffect(() => {
    if (token) {
      getAssessmentHeaderDataFunc();
    }
    setActiveTab("active");
  }, [token]);

  useEffect(() => {
    if (activeTab === "active" && token) {
      const activeTabWithBadge = statsData.find(
        (stat) => stat.key === "active" && stat.badge
      );

      if (activeTabWithBadge) {
        getAssessmentCountSeenApi(token, "active")
          .then(() => {
            getAssessmentHeaderDataFunc();
          })
          .catch((error) => {
            console.log(error);
          });
      }
    }
  }, [activeTab, statsData]);

  useEffect(() => {
    if (activeTab) {
      getAssessmentByStatusFunc();
    }

    return () => {
      stopTimeSync();
    };
  }, [activeTab]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeTab) {
        getAssessmentByStatusFunc();
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [searchValue]);

  useEffect(() => {
    if (activeTab === "active") {
      startPolling();
    } else {
      stopPolling();
      stopTimeSync();
    }

    return () => {
      stopPolling();
      stopTimeSync();
    };
  }, [activeTab, startPolling, stopPolling, stopTimeSync]);

  const [isLoading, setIsLoading] = useState(false);

  return (
    <>
      {isLoading && <Loader />}
      {!isShowViewAnalyticsPage ? (
        <div className="my-assessment-container">
          <div className="assessment-header-section">
            <div
              className={`header-banner ${
                activeTab === "active"
                  ? "new-tab-banner"
                  : activeTab === "completed"
                  ? "completed-tab-banner"
                  : activeTab === "incompleted"
                  ? "incompleted-tab-banner"
                  : "result-tab-banner"
              }`}>
              Enhance Students Learning Skills With Effective Strategies For
              Goal-Setting, Active Learning, Time Management, And Motivation For
              Academic
            </div>

            <div className="stats-grid">
              {statsData.map((stat, index) => {
                return (
                  <div key={index} className="stat-card">
                    <div className="icon-wrapper">
                      <img src={stat.icon} />
                      {stat.badge && (
                        <span className="badge">{stat.badge}</span>
                      )}
                    </div>
                    <div className="stat-content">
                      <div className="stat-title">{stat.title}</div>
                      <div className="stat-count">{stat.count}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="controls-section">
            <div className="tabs">
              <button
                className={`tab ${activeTab === "active" ? "active" : ""}`}
                onClick={() => handleTabClick("active")}>
                New
              </button>
              <button
                className={`tab ${activeTab === "completed" ? "active" : ""}`}
                onClick={() => handleTabClick("completed")}>
                Completed
              </button>
              <button
                className={`tab ${activeTab === "incompleted" ? "active" : ""}`}
                onClick={() => handleTabClick("incompleted")}>
                Incomplete
              </button>
              <button
                className={`tab ${activeTab === "result" ? "active" : ""}`}
                onClick={() => handleTabClick("result")}>
                Results
              </button>
            </div>

            <div className="search-box">
              <input
                type="text"
                placeholder="Search by assessment name ....."
                className="search-input"
                onChange={(e) => setSearchValue(e.target.value)}
              />
              <img
                className="search-icon"
                src={"/assests/svg/assessmentSearchIcon.svg"}
              />
            </div>
          </div>

          <div
            className={`assessments-grid ${
              activeTab === "completed" ? "results-grid" : ""
            }`}>
            {assessments[activeTab]?.length > 0 ? (
              assessments[activeTab].map((assessment) => (
                <div
                  key={assessment.id}
                  className={`assessment-card card-${activeTab}`}>
                  <div className="card-header">
                    <h3 className="card-title">
                      <ToolTipAndLink
                        value={assessment.name}
                        isWidthBasedOverflow={true}
                      />
                    </h3>
                    <p className="card-meta">
                      {formatMonthYear(assessment.month_year)} |{" "}
                      {getCategoryName(assessment.category)} |{" "}
                      {assessment.test_type === "hybrid"
                        ? "Hybrid"
                        : assessment.test_type === "mcq"
                        ? "MCQ"
                        : assessment.test_type === "descriptive"
                        ? "Descriptive"
                        : "-"}
                    </p>
                  </div>

                  <div className="card-tags">
                    {assessment.test_type === "hybrid" ? (
                      ["mcq", "descriptive"].map((type) => {
                        const isOnline =
                          type === "mcq"
                            ? assessment.mcq_publish_type_online
                            : assessment.descriptive_publish_type_online;
                        const isEQuestionPaper =
                          type === "mcq"
                            ? assessment.mcq_online_paper
                            : assessment.descriptive_online_paper;

                        return (
                          <span
                            key={type}
                            className={`tag tag-${
                              isOnline ? "online" : "offline"
                            } ${
                              activeTab === "completed" ? "tag-results" : ""
                            }`}>
                            {type === "mcq" ? "MCQ" : "Descriptive"}:
                            <p>
                              {isOnline
                                ? "Online"
                                : isEQuestionPaper
                                ? "Offline (E-Question Paper)"
                                : "Offline"}
                            </p>
                          </span>
                        );
                      })
                    ) : (
                      <span
                        className={`tag tag-${
                          assessment.mcq_publish_type_online
                            ? "online"
                            : "offline"
                        } ${activeTab === "completed" ? "tag-results" : ""}`}>
                        {assessment.test_type === "mcq" ? "MCQ" : "Descriptive"}
                        :
                        <p>
                          {assessment.mcq_publish_type_online ||
                          assessment.descriptive_publish_type_online
                            ? "Online"
                            : assessment.mcq_online_paper ||
                              assessment.descriptive_online_paper
                            ? "Offline (E-Question Paper)"
                            : "Offline"}
                        </p>
                      </span>
                    )}
                  </div>

                  {activeTab === "active" && (
                    <>
                      <div className="card-details">
                        <div className="detail-item">
                          <div className="detail-label">Date:</div>
                          <div className="detail-value">
                            {getExamDateFunc(assessment)}
                          </div>
                        </div>
                        <div className="detail-item">
                          <div className="detail-label">Duration:</div>
                          <div className="detail-value">
                            <ToolTipAndLink
                              value={minutesToDuration(assessment.duration)}
                              isWidthBasedOverflow={true}
                            />
                          </div>
                        </div>
                        <div className="detail-item">
                          <div className="detail-label">Total Marks:</div>
                          <div className="detail-value">
                            {assessment.total_marks}
                          </div>
                        </div>
                      </div>

                      <div className="card-footer">
                        <div className="checking-time">
                          Check-in Time :{" "}
                          <span>{getCheckingTime(assessment)}</span>
                        </div>
                        {(() => {
                          const startTime = getAssessmentStartTimeString(assessment);
                          const allowedByMode = isAssessmentStartAllowedByMode(assessment);
                          const isOfflineOnly = !startTime;
                          const testType = (assessment?.test_type || "").toLowerCase();

                          const descriptiveAvailable = Boolean(
                            assessment?.descriptive_publish_type_online ||
                              assessment?.descriptive_online_paper
                          );

                          const shouldDelayStartForHybridMcqOffline =
                            testType === "hybrid" &&
                            !assessment?.mcq_publish_type_online &&
                            Number(assessment?.mcq_duration) > 0 &&
                            descriptiveAvailable;

                          const canStartForAssessment = (() => {
                            if (!startTime) return false;

                            if (!shouldDelayStartForHybridMcqOffline) {
                              return canStartAssessment(startTime);
                            }

                            const baseStartTimestamp = normalizeToMinuteTimestamp(startTime);
                            if (!baseStartTimestamp) return false;

                            const mcqDurationSeconds =
                              Math.floor(Number(assessment?.mcq_duration)) * 60;
                            const effectiveStartTimestamp =
                              baseStartTimestamp + mcqDurationSeconds;

                            return currentServerTime >= effectiveStartTimestamp;
                          })();

                          const isDisabled =
                            !allowedByMode || isOfflineOnly || !canStartForAssessment;
                          return (
                        <button
                          className={`start-btn ${
                            isDisabled ? "disabled" : ""
                          }`}
                          onClick={() => {
                            if (token && !isDisabled) {
                              clearNewUiExamSessionStorage();
                              const url = `/${institution}/my-assessment/${assessment.id}`;
                              const tabName = `assessment-${assessment.id}`;
                              window.open(url, tabName);
                            }
                          }}
                          disabled={isDisabled}>
                          Start Assessment
                        </button>
                          );
                        })()}
                      </div>
                    </>
                  )}

                  {activeTab === "completed" && (
                    <>
                      <div className="card-details">
                        <div className="detail-item">
                          <div className="detail-label">Date:</div>
                          <div className="detail-value">
                            {getExamDateFunc(assessment)}
                          </div>
                        </div>
                        <div className="detail-item">
                          <div className="detail-label">Duration:</div>
                          <div className="detail-value">
                            <ToolTipAndLink
                              value={minutesToDuration(assessment.duration)}
                              isWidthBasedOverflow={true}
                            />
                          </div>
                        </div>
                        <div className="detail-item">
                          <div className="detail-label">Total Marks:</div>
                          <div className="detail-value">
                            {assessment.total_marks}
                          </div>
                        </div>
                      </div>

                      <div className="card-footer results-footer">
                        <p className="results-message">
                          "Best of luck! Results will be updated soon."
                        </p>
                      </div>
                    </>
                  )}

                  {activeTab === "incompleted" && (
                    <>
                      <div className="card-details">
                        <div className="detail-item">
                          <div className="detail-label">Date:</div>
                          <div className="detail-value">
                            {getExamDateFunc(assessment)}
                          </div>
                        </div>
                        <div className="detail-item">
                          <div className="detail-label">Duration:</div>
                          <div className="detail-value">
                            <ToolTipAndLink
                              value={minutesToDuration(assessment.duration)}
                              isWidthBasedOverflow={true}
                            />
                          </div>
                        </div>
                        <div className="detail-item">
                          <div className="detail-label">Total Marks:</div>
                          <div className="detail-value">
                            {assessment.total_marks}
                          </div>
                        </div>
                      </div>

                      <div className="card-footer incomplete-footer">
                        <div className="status-info">
                          Status : <span className="status-absent">Absent</span>
                        </div>
                        <button
                          className="action-btn preview-btn"
                          onClick={() => {
                            setIsShowPreviewPage(true);
                            setPreviewAssessmentId(assessment.id);
                          }}>
                          <img
                            src={"/assests/svg/previewQuestionPaperIcon.svg"}
                          />{" "}
                          Preview Question Paper
                        </button>
                      </div>
                    </>
                  )}

                  {activeTab === "result" && (
                    <>
                      <div className="card-details">
                        <div className="detail-item">
                          <div className="detail-label">
                            Result Publish Date:
                          </div>
                          <div className="detail-value">
                            {getExamDateFunc(assessment)}
                          </div>
                        </div>
                        <div className="detail-item">
                          <div className="detail-label">Total Marks:</div>
                          <div className="detail-value">
                            {assessment.total_marks}
                          </div>
                        </div>
                        <div className="detail-item">
                          <div className="detail-label">Obtained Marks:</div>
                          <div className="detail-value">
                            {assessment.obtained_mark}
                          </div>
                        </div>
                      </div>

                      <div className="card-footer completed-footer">
                        <button className="action-btn download-btn">
                          <img src={"/assests/svg/downloadResultIcon.svg"} />{" "}
                          Download Results
                        </button>
                        <button
                          className="action-btn analytics-btn"
                          onClick={() => {
                            setPreviewAssessmentId(assessment.id);
                            setIsShowViewAnalyticsPage(true);
                          }}>
                          <img src={"/assests/svg/viewAnalyticsIcon.svg"} />{" "}
                          View Analytics
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            ) : (
              <div className="empty-text">No data Available</div>
            )}
          </div>

          {isShowPreviewPage && (
            <PreviewQuestionPaper
              open={isShowPreviewPage}
              onClose={() => {
                setIsShowPreviewPage(false);
                setPreviewAssessmentId(null);
              }}
              previewAssessmentId={previewAssessmentId}
            />
          )}
        </div>
      ) : (
        <AnalyticsResultPage
          setIsShowViewAnalyticsPage={setIsShowViewAnalyticsPage}
          previewAssessmentId={previewAssessmentId}
          setPreviewAssessmentId={setPreviewAssessmentId}
        />
      )}
    </>
  );
};

export default MyAssessmentComponent;

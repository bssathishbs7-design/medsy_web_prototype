import React, { useEffect, useState } from "react";
import "../styles/scss/components/analyticsResultPage.scss";
import OverallScore from "./overallScore";
import NewProgressScore from "./newProgressScore";
import CognitiveLevelChart from "./cognitiveLevelChart";
import FunctionTagsChart from "./functionTagChart";
import SkillFocusChart from "./skillFocusChart";
import CreatedQuestions from "./createdQuestions";
import backScreenIcon from "../../public/assests/svg/backScreenIcon.svg";
import Image from "next/image";
import { getSingleAssessmentResultApi } from "../helper/apicalls/components/assessment";
import Cookies from "js-cookie";
import Loader from "../loading";

const AnalyticsResultPage = ({
  setIsShowViewAnalyticsPage,
  previewAssessmentId,
  setPreviewAssessmentId,
}) => {
  const token = Cookies.get("token");
  const [isLoading, setIsLoading] = useState(false);

  const [assessmentChartData, setAssessmentChartData] = useState();

  const [questionData, setQuestionData] = useState([]);

  const [headerData, setHeaderData] = useState({
    name: "",
    description: "",
    duration: "00",
    totalMarks: "00",
    mcqs: "00",
    descriptive: "00",
    total_questions: "00",
    type: "",
    studentName: "",
    studentId: "",
    attedance: false,
    category: "",
    percentage: "00",
    mcqAttemptedQuestion: "00",
    descriptiveAttemptedQuestion: "00",
    obtainedMark: "00",
  });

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

  const getAnalyticsApiFunc = async () => {
    try {
      setIsLoading(true);
      const res = await getSingleAssessmentResultApi(
        token,
        previewAssessmentId
      );

      setIsLoading(false);
      setAssessmentChartData(res);
    } catch (error) {
      console.log(error);
    }
  };

  function convertMinutesToHHMM(minutes) {
    if (!minutes) return "00:00";
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  const transformToQuestionData = (apiData = []) => {
    if (!apiData || apiData.length === 0) {
      return [];
    }

    return apiData.map((section, sectionIndex) => {
      return {
        sectionTitle: section.section_name || `Section ${sectionIndex + 1}`,
        sectionMarks: section.total_marks || 0,
        isEditing: sectionIndex === apiData.length - 1,
        questions: (section.questions || []).map((q) => {
          const mainQ = q.question_data || {};
          const optionsArray = mainQ?.options
            ? Object.keys(mainQ.options).map((key) => ({
                id: key,
                text: mainQ.options[key] || "",
                isCorrect: mainQ.answer === key,
                showCheck: false,
              }))
            : [];

          let analyticsForThisQuestion = q.analytics || null;

          const subQuestionsArray =
            q.sub_questions || mainQ.sub_questions || [];

          const subQuestions = subQuestionsArray.map((sub) => {
            const subQData = sub.question_data || sub.question || {};
            const subAnalytics = sub.analytics || null;
            return {
              id: subQData.id || sub.sub_question_id || "",
              text: subQData.question || "",
              marks: subQData.mark || 0,
              question_type: subQData.question_type || "descriptive",
              sequence: sub.sequence || 0,
              topic: subQData.layer2 || [],
              competency: subQData.layer3 || [],
              subject: subQData.subject || [],
              questionData: subQData,
              analytics: subAnalytics,
              author: subQData.author,
              explanation: sub?.question?.explanation,
            };
          });

          const transformedQuestion = {
            id: mainQ.id || q.question_id || "",
            text: mainQ.question || "",
            frameId: `id_Frame_${mainQ.id || q.question_id || ""}`,
            marks: q.marks || mainQ.mark || 0,
            options: optionsArray,
            subQuestions,
            topic: mainQ.layer2 || [],
            competency: mainQ.layer3 || [],
            subject: mainQ.subject || [],
            analytics: analyticsForThisQuestion,
            questionData: mainQ,
            author: mainQ.author,
            explanation: mainQ.explanation,
          };
          return transformedQuestion;
        }),
      };
    });
  };

  useEffect(() => {
    if (assessmentChartData?.analytics_data.sections_with_analytics) {
      const transformedData = transformToQuestionData(
        assessmentChartData?.analytics_data?.sections_with_analytics
      );

      if (transformedData.length > 0) {
        setQuestionData(transformedData);
      }
    }

    if (assessmentChartData?.assessment_data) {
      setHeaderData({
        name: assessmentChartData?.assessment_data?.name || "",
        duration:
          convertMinutesToHHMM(
            assessmentChartData?.assessment_data?.duration
          ) || "",
        totalMarks: String(
          assessmentChartData?.assessment_data?.total_marks || ""
        ),
        mcqs: assessmentChartData?.assessment_data?.mcq || 0,
        descriptive: assessmentChartData?.assessment_data?.descriptive || 0,
        total_questions:
          assessmentChartData?.assessment_data?.total_questions || 0,
        type:
          assessmentChartData?.assessment_data?.test_type?.toLowerCase() ===
          "mcq"
            ? "MCQ"
            : assessmentChartData?.assessment_data?.test_type?.toLowerCase() ===
              "descriptive"
            ? "Descriptive"
            : "Hybrid(MCQ + Descriptive)",
        evaluationStatus: assessmentChartData?.user_data?.eval_status,
        studentsCount: assessmentChartData?.assessment_data.tot_users,
        studentPresentCount:
          assessmentChartData?.assessment_data?.present_count,
        studentName: assessmentChartData?.user_data?.name,
        studentId: assessmentChartData?.user_data?.student_id,
        attedance: assessmentChartData?.user_data?.attendance,
        category: assessmentChartData.assessment_data.category,
        mcqAttemptedQuestion: assessmentChartData?.user_data?.mcq_attempted,
        descriptiveAttemptedQuestion:
          assessmentChartData?.user_data?.descriptive_attempted,
        obtainedMark: assessmentChartData.user_data.total_marks,
        percentage: assessmentChartData.user_data.percentage,
      });
    }
  }, [assessmentChartData]);

  const mastryResponse = assessmentChartData?.charts?.mastery_score?.data || [];

  const mastryMap = mastryResponse.reduce((acc, item) => {
    acc[item.name.toLowerCase().replace(/\s/g, "_")] = item.scored ?? 0;
    return acc;
  }, {});

  const transformedMastryScoreData = {
    application: {
      percentage: mastryMap.application ?? 0,
      scored: mastryMap.application ?? 0,
    },
    critical_thinking: {
      percentage: mastryMap.critical_thinking ?? 0,
      scored: mastryMap.critical_thinking ?? 0,
    },
    direct: {
      percentage: mastryMap.direct ?? 0,
      scored: mastryMap.direct ?? 0,
    },
    reasoning: {
      percentage: mastryMap.reasoning ?? 0,
      scored: mastryMap.reasoning ?? 0,
    },
    total_percentage:
      assessmentChartData?.charts?.mastery_score?.total_percentage ?? 0,
  };

  useEffect(() => {
    getAnalyticsApiFunc();
  }, []);

  return (
    <>
      {isLoading && <Loader />}
      <div className="analytics-result-page">
        <div className="info-text-wrapper">
          <div className="assessment-header-status-wrapper">
            <div className="assessment-header-top">
              <button
                className="backBtn"
                onClick={() => {
                  setIsShowViewAnalyticsPage(false);
                  setPreviewAssessmentId(null);
                }}>
                <Image className="backArrow" src={backScreenIcon} /> Back to the
                Screen
              </button>
              <div className="assessment-name">{headerData.name}</div>
              <div class="stat-item type-total-mark">
                <span class="stat-label">
                  Total Marks:{" "}
                  <span class="stat-value total-mark-label">
                    {headerData.totalMarks}
                  </span>
                </span>
              </div>
            </div>

            <div className="student-assessment-status">
              <div className="stat-item student-name-label">
                <span className="stat-label">
                  Name of the Student : {""}
                  <span className="stat-value stat-warning">
                    {headerData.studentName}
                  </span>
                </span>
              </div>
              <div className="stat-item student-id-label">
                <span className="stat-label">
                  Student ID : {""}
                  <span className="stat-value">{headerData.studentId}</span>
                </span>
              </div>

              <div className="stat-item total-questions-label">
                <span className="stat-label">
                  Total Questions : {""}
                  <span className="stat-value">{headerData.totalMarks}</span>
                </span>
              </div>
              <div className="stat-item obtained-mark-label">
                <span className="stat-label">
                  Obtained Mark :{" "}
                  <span className={`stat-value `}>
                    {headerData.obtainedMark}
                  </span>
                </span>
              </div>
            </div>
            <div className="student-assessment-status">
              <div className="stat-item type-label">
                <span className="stat-label">
                  Type : {""}
                  <span className="stat-value">{headerData.type}</span>
                </span>
              </div>
              <div className="stat-item category-label">
                <span className="stat-label">
                  Category : {""}
                  <span className="stat-value">
                    {getCategoryName(headerData.category)}
                  </span>
                </span>
              </div>
              {(headerData.type === "Hybrid(MCQ + Descriptive)" ||
                headerData.type === "MCQ") && (
                <div className="stat-item mcq-attempted-label">
                  <span className="stat-label">
                    MCQ's - Attempted : {""}
                    <span className="stat-value">
                      {headerData.mcqAttemptedQuestion}
                    </span>
                  </span>
                </div>
              )}
              {(headerData.type === "Hybrid(MCQ + Descriptive)" ||
                headerData.type === "Descriptive") && (
                <div className="stat-item descriptive-attempted-label">
                  <span className="stat-label">
                    Descriptive - Attempt : {""}
                    <span className="stat-value">
                      {headerData.descriptiveAttemptedQuestion}
                    </span>
                  </span>
                </div>
              )}
              <div className="stat-item percentage-label">
                <span className="stat-label">
                  Percentage :{" "}
                  <span className="stat-value">{headerData.percentage}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="summary-section">
          <div className="summary-left-section">
            <div className="summary-text">Student summary</div>
            <div className="summary-score-section">
              <div className="total-avg-text">Total Assessment Marks</div>
              <div className="summary-score-text">
                {assessmentChartData?.analytics_data?.overall_percentage ??
                  assessmentChartData?.analytics_data?.overall_percentage_avg ??
                  0}
                /100
              </div>
            </div>
          </div>
          <div className="summary-right-section">
            <div className="summary-data-wrapper">
              {assessmentChartData?.analytics_data?.section_performance
                ?.length > 0 ? (
                assessmentChartData.analytics_data.section_performance.map(
                  (data) => {
                    return (
                      <>
                        {data.section_name && (
                          <div className="single-summary-data">
                            <div className="summary-text">{`${data.section_name} - `}</div>
                            <div className="summary-score">
                              {data.obtained}/{data.total}
                            </div>
                          </div>
                        )}
                      </>
                    );
                  }
                )
              ) : (
                <div></div>
              )}
            </div>
          </div>
        </div>
        <div className="analytics-mastry-score">
          <div className="analytics-mastry-left-section">
            <OverallScore
              masteryScore={transformedMastryScoreData}
              overallMastery={transformedMastryScoreData}
              isAnalyticResultPage={true}
            />
          </div>
          <div className="analytics-mastry-right-section">
            <NewProgressScore
              masteryScore={
                assessmentChartData?.charts?.thinking_level?.data[0]?.value ?? 0
              }
              innerChartText={"HoT - Higher Order Thinking"}
            />
            <NewProgressScore
              masteryScore={
                assessmentChartData?.charts?.thinking_level?.data[1]?.value ?? 0
              }
              innerChartText={"LoT - Lower Order Thinking"}
            />
          </div>
        </div>
        <div className="cognitive-function-tag-chart">
          <div className="cognitive-chart-wrapper">
            <CognitiveLevelChart
              chartData={assessmentChartData?.charts?.cognitive_level}
            />
          </div>
          <div className="function-tag-chart-wrapper">
            <FunctionTagsChart
              functionChartData={assessmentChartData?.charts?.function}
            />
          </div>
        </div>
        <div className="skill-focus-chart-container">
          <SkillFocusChart
            functionChartData={assessmentChartData?.charts?.skill_focus}
          />
        </div>

        <div className="analytics-page-created-question">
          <CreatedQuestions
            data={questionData}
            headerText={""}
            isAnalyticsPage={true}
            isViewPage={true}
            isSingleUser={true}
          />
        </div>
      </div>
    </>
  );
};

export default AnalyticsResultPage;

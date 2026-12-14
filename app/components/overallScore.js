import React, { useEffect, useState } from "react";
import "../styles/scss/components/overallScore.scss";
import dynamic from "next/dynamic";
import { Doughnut } from "react-chartjs-2";
import {
  Chart as chartjs,
  ArcElement,
  LinearScale,
  CategoryScale,
  Legend,
  Title,
  Tooltip,
} from "chart.js";
const CommonDropdown = dynamic(
  () => import("../helper/common/commonDropDown"),
  { ssr: false }
);

const MASTERY_CARD_DATA = [
  { name: "Direct Comprehension", value: "0%", key: "direct" },
  { name: "Critical Thinking", value: "0%", key: "critical_thinking" },
  { name: "Reasoning Skills", value: "0%", key: "reasoning" },
  { name: "Clinical Understanding", value: "0%", key: "application" },
];

const getMasteryCardData = (source) =>
  MASTERY_CARD_DATA.map((skill) => ({
    ...skill,
    value: `${source?.[skill.key]?.percentage || 0}%`,
  }));

const OverallScore = ({
  dashboard,
  masteryScore = [],
  overallMastery,
  isAnalyticResultPage = false,
}) => {
  chartjs.register(
    ArcElement,
    LinearScale,
    CategoryScale,
    Legend,
    Title,
    Tooltip
  );

  const [selectedSubject, setSelectedSubject] = useState("overall");
  const [cardData, setCardData] = useState(MASTERY_CARD_DATA);
  const [topicOptions, setTopicOptions] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState("overall");
  const [subjectBasedTopics, setSubjectBasedTopics] = useState([]);

  const subjectOptions = Array.isArray(masteryScore)
    ? masteryScore.map((subject) => ({
        key: subject.subject_name,
        name: subject.subject_name,
        id: subject.key,
      }))
    : [];

  subjectOptions.length > 0 &&
    subjectOptions?.unshift({
      key: "overall",
      name: "Overall",
      id: "overall",
    });

  const handleSubjectSelect = (subjectKey) => {
    setSelectedSubject(subjectKey);
    if (subjectKey.toLowerCase() !== "overall") {
      const matchedTopic = Array.isArray(masteryScore)
        ? masteryScore.find((newData) => newData.key === subjectKey)
        : null;
      setSelectedTopic("overall");
      setSubjectBasedTopics(matchedTopic?.topic || []);
    }
  };

  const handleTopicSelect = (topicKey) => {
    setSelectedTopic(topicKey);
  };

  const selectedData =
    selectedSubject === "overall"
      ? overallMastery
      : Array.isArray(masteryScore)
      ? masteryScore.find((data) => data.key === selectedSubject)
      : null;

  const selectedTopicData =
    selectedTopic !== "overall" &&
    subjectBasedTopics?.find((data) => data.key === selectedTopic);

  const data = {
    datasets: [
      {
        data:
          selectedTopic === "overall"
            ? [
                selectedData?.total_percentage || 0,
                100 - (selectedData?.total_percentage || 0),
              ]
            : [
                selectedTopicData?.total_percentage || 0,
                100 - (selectedTopicData?.total_percentage || 0),
              ],
        backgroundColor: ["#00A575", "#DBE4E6"],
        borderWidth: 0,
        circumference: 230,
        rotation: 245,
      },
    ],
  };

  const config = {
    type: "doughnut",
    data: data,
    options: {
      cutout: "95%",
      responsive: true,
      maintainAspectRatio: false,
      AspectRatio: 0.3,
      radius: "80%",
    },
  };

  useEffect(() => {
    const isOverall = selectedSubject === "overall";
    const source = isOverall ? overallMastery : selectedData;

    setCardData(getMasteryCardData(source));

    if (selectedSubject === "overall") {
      setSelectedTopic("overall");
    }
  }, [overallMastery, selectedData, selectedSubject]);

  useEffect(() => {
    if (subjectBasedTopics.length > 0) {
      let newTopicOptions = subjectBasedTopics?.map((topic) => ({
        key: topic.topic_name,
        name: topic.topic_name,
        id: topic.key,
      }));

      newTopicOptions?.unshift({
        key: "overall",
        name: "Overall",
        id: "overall",
      });

      setTopicOptions(newTopicOptions);
    } else {
      const newTopicOptions = [
        {
          key: "overall",
          name: "Overall",
          id: "overall",
        },
      ];

      setTopicOptions(newTopicOptions);
    }
  }, [selectedSubject, subjectBasedTopics]);

  useEffect(() => {
    const source =
      selectedTopic === "overall" ? selectedData : selectedTopicData;

    if (selectedTopic !== "overall" && subjectBasedTopics.length > 0) {
      setCardData(getMasteryCardData(source));
    } else if (selectedTopic === "overall") {
      setCardData(getMasteryCardData(source));
    }
  }, [
    selectedTopic,
    selectedData,
    selectedTopicData,
    subjectBasedTopics.length,
  ]);

  return (
    <div className="overall-score-main d-flex-col">
      <div className="overall-score-header">
        <span className="overall-score-header-text">
          Progress Based Mastery
        </span>
      </div>
      <div className="overall-score-body-wrapper d-flex-col">
        <div className="overall-score-body d-flex-col gap-8">
          {!isAnalyticResultPage && !dashboard && (
            <div className="overall-score-body-top">
              <CommonDropdown
                value={selectedSubject}
                options={subjectOptions}
                onChange={(e) => handleSubjectSelect(e.target.value)}
                placeholder="Select Subject"
                optionLabelKey="name"
                optionValueKey="key"
                isIdbasedSelection={true}
              />
              {selectedSubject !== "overall" && topicOptions.length > 0 ? (
                <CommonDropdown
                  value={selectedTopic}
                  options={topicOptions}
                  onChange={(e) => handleTopicSelect(e.target.value)}
                  placeholder="Select Subject"
                  optionLabelKey="name"
                  optionValueKey="key"
                  isIdbasedSelection={true}
                />
              ) : null}
            </div>
          )}

          <div className="overall-score-body-bottom">
            <Doughnut
              className="doughnut-chart"
              data={config.data}
              options={config.options}
            />
            <div className="overall-score-container d-flex-col">
              <span className="overall-your-score-text">
                Your Mastery Score{" "}
              </span>
              <span className="overall-your-mark-text">
                {selectedTopic === "overall"
                  ? selectedData?.total_percentage || 0
                  : selectedTopicData?.total_percentage || 0}{" "}
                %
              </span>
            </div>
          </div>
        </div>
        <div className="overall-score-cards">
          {cardData.map((newData, index) => (
            <div className="single-mastery-card" key={index}>
              <div className="single-mastery-card-value">{newData.value}</div>
              <div className="single-mastery-card-name">{newData.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OverallScore;

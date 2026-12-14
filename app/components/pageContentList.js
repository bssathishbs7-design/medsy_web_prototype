"use client";

import React, { useEffect, useState } from "react";
import "../styles/scss/components/pageContentList.scss";
import dynamic from "next/dynamic";

const CommonDropdown = dynamic(
  () => import("../helper/common/commonDropDown"),
  { ssr: false }
);

const PageContentList = ({
  data,
  totalTime,
  subject,
  overAllData,
  dropdownContentData,
}) => {
  const [selectedSubject, setSelectedSubject] = useState("overall");
  const [selectedSubjectData, setSelectedSubjectData] = useState(overAllData);
  const [overallContentData, setOverAllContentData] = useState([]);
  const newOverAllData = {
    key: "Overall",
    name: "Overall",
    id: "overall",
    total_learn_count: overAllData,
  };
  const pageContent = [
    {
      name: "Total Layer 1",
      count: 834,
    },
    {
      name: "Total Layer 2",
      count: 434,
    },
    {
      name: "Total Layer 3",
      count: 100,
    },
    {
      name: "Total Learn Materials",
      count: 834,
    },
    {
      name: "Total Exams",
      count: 134,
    },
    {
      name: "Total Mcqs",
      count: 34,
    },
  ];
  let subjectOptions = [
    { key: "Overall", name: "Overall", id: "overall" },
    ...(Array.isArray(subject)
      ? subject.map((subject) => ({
          key: subject?.name,
          name: subject?.name,
          id: subject?.key,
        }))
      : []),
  ];

  const handleSubjectSelect = (data) => {
    setSelectedSubject(data);
    const subjectData = overallContentData?.find((item) => {
      if (item?.key.toLowerCase() === data.toLowerCase()) {
        return item.total_learn_count;
      }
    });
    setSelectedSubjectData(subjectData?.total_learn_count || []);
  };

  useEffect(() => {
    setOverAllContentData([newOverAllData, ...dropdownContentData]);
  }, []);

  return (
    <div className="page-content-list-container">
      <p className="page-content-select-text m-0">Subject</p>
      <div className="page-content-card-wrapper">
        <div className="page-content d-flex-col">
          <CommonDropdown
            value={selectedSubject}
            options={subjectOptions}
            onChange={(e) => {
              console.log(
                "Dropdown change event:",
                typeof e.target.value,
                e.target.value
              );
              handleSubjectSelect(e.target.value);
            }}
            placeholder="Select Subject"
            optionLabelKey="name"
            optionValueKey="key"
            isIdbasedSelection={true}
          />
        </div>
        <div className="page-content-data">
          {selectedSubjectData?.map((val, index) => (
            <div className="single-page-content-card" key={index}>
              <div className="page-content-name">{val.name}</div>
              <div className="page-content-count">{val.count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PageContentList;

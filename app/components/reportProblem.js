"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useState, useRef } from "react";
import "../styles/scss/components/reportProblem.scss";
import uploadIconActive from "../../public/assests/svg/uploadActiveIcon.svg";
import Image from "next/image";
import dropdownarrowed from "../../public/assests/svg/dropdownarrow.svg";
import BreadToolTip from "./breadToolTip";
import HomeIcon from "../../public/assests/svg/homeIcon.svg";
import Cookies from "js-cookie";
import getBreadCrumpsDataApi from "../helper/apicalls/components/breadcrumps";
import { createReport } from "../helper/apicalls/components/report";
import CommonDropdown from "../helper/common/commonDropDown";

const Accordion = dynamic(() => import("@mui/material/Accordion"), {
  ssr: false,
});
const AccordionSummary = dynamic(
  () => import("@mui/material/AccordionSummary"),
  { ssr: false }
);
const AccordionDetails = dynamic(
  () => import("@mui/material/AccordionDetails"),
  { ssr: false }
);
const Loader = dynamic(() => import("../loading"), { ssr: false });

const ReportProblem = () => {
  const initialValue = {
    location: "",
    category: "",
    problem: "",
  };
  const [values, setValues] = useState(initialValue);
  const [breaddata, setBreaddata] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [submit, setSubmit] = useState(true);
  const [year, setYear] = useState({ key: "", name: "" });
  const [problemList, setProblemList] = useState([
    { key: "Page Break", name: "Page Break" },
    { key: "Bug", name: "Bug" },
  ]);
  const institution =
    typeof window !== "undefined" && localStorage.getItem("institution");
  const [isLoading, setIsLoading] = useState(false);

  // const elementRef = useRef(null);
  // const path = usePathname();
  // const [isOverflow, setisOverflow] = useState(false);
  // const checkOverflow = () => {
  //   if (elementRef.current) {
  //     setisOverflow(
  //       elementRef.current.scrollWidth > elementRef.current.clientWidth
  //     );
  //   }
  // };

  // useEffect(() => {
  //   checkOverflow();
  // }, [elementRef.current]);

  const handleChanges = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
  };

  const token = Cookies.get("token");
  const course = Cookies.get("course");

  const getBreadcrumps = async () => {
    try {
      const res = await getBreadCrumpsDataApi(course, token);
      console.log(course);

      const data = await res.json();
      setBreaddata(data);
    } catch (err) {
      console.error("Error fetching breadcrumbs:", err);
    }
  };
  const handleSubmitReport = (e) => {
    e.preventDefault();
    try {
      values.location = `/${institution}/learn/${course}/${
        year.key ? year.key : ""
      }`;
      const report = createReport(values, token);
      setValues(initialValue);
      setYear({ key: "", name: "" });
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (course && token) {
      getBreadcrumps();
    }
  }, []);

  useEffect(() => {
    if (values.category && values.problem) {
      setSubmit(false);
    } else {
      setSubmit(true);
    }
  }, [values]);
  return isLoading ? (
    <Loader />
  ) : (
    <div className="report-problem-main-component d-flex-col">
      <div className="problem-location-breadcrumbs d-flex-col">
        <p className="problem-location-text">
          Where did you face the problem (Optional)
        </p>
        <div className="breadcrumbs-path">
          <div className="breadcrumps-data d-flex gap-16">
            <div className="breadcrumps-home-container d-flex-al">
              <Image src={HomeIcon} width={16} height={16} alt="" />
            </div>
            {breaddata.length > 0 && (
              <Accordion
                expanded={expanded}
                onChange={() => setExpanded(!expanded)}>
                <AccordionSummary
                  expandIcon={
                    <Image
                      src={dropdownarrowed}
                      alt="alt"
                      width={16}
                      height={16}
                      style={{ marginLeft: 5 }}
                    />
                  }>
                  <BreadToolTip
                    value={
                      year.name ? { key: year.name } : { key: "Select Year" }
                    }
                  />
                </AccordionSummary>
                <AccordionDetails>
                  {breaddata[0]?.year?.map((data, ind) => {
                    const key = Object.keys(data)[0];
                    const value = data[key];
                    return (
                      <div
                        key={ind}
                        className="accordion-item cursor-pointer"
                        onClick={() => {
                          setYear({ key: key, name: value });
                          // setExpanded(false);
                        }}>
                        <BreadToolTip value={data} setExpanded={setExpanded} />
                      </div>
                    );
                  })}
                </AccordionDetails>
              </Accordion>
            )}
          </div>
        </div>
      </div>
      <form
        onSubmit={(e) => {
          handleSubmitReport(e);
        }}
        className="report-form d-flex-col">
        <div className="">
          <p className="label-category">Category</p>
          <CommonDropdown
            options={problemList}
            onChange={handleChanges}
            value={values?.category}
            name="category"
            placeholder="Select"
            optionLabelKey="name"
            optionValueKey="key"
            className="category-select w-100"
          />
        </div>
        <div className="problem-faced-div">
          <p className="label-problem">Problem you faced</p>
          <textarea
            name="problem"
            placeholder="Enter the Problems"
            onChange={handleChanges}
            value={values?.problem}></textarea>
        </div>
        <button
          type="submit"
          className={`submit-report d-flex-al gap-8 cursor-ptr ${
            submit ? "disabled" : "active"
          }`}
          disabled={submit}>
          <Image src={uploadIconActive} alt="" width={16} height={16} />
          Submit
        </button>
      </form>
    </div>
  );
};

export default ReportProblem;

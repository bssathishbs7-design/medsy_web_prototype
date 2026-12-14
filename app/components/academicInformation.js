import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/academicInformation.scss";
const Loader = dynamic(() => import("../loading"), { ssr: false });
const CommonDropdown = dynamic(
  () => import("../helper/common/commonDropDown"),
  { ssr: false },
);
import { getYearList } from "../helper/apicalls/signUp";
import { updateUserDetails } from "../helper/apicalls/profile";
import saveActiveIcon from "../../public/assests/svg/saveIconSelected.svg";
import EditIcon from "../../public/assests/svg/editIcon.svg";
import closeIcon from "../../public/assests/svg/crossIcon.svg";
import closeIconDark from "../../public/assests/svgDark/crossIconDark.svg";
import EditIconDark from "../../public/assests/svgDark/editIconDark.svg";
import Image from "next/image";
import { useTheme } from "./themeContent";
import Cookies from "js-cookie";

const AcademicInformation = ({ userData, handleRefresh }) => {
  const initialValue = {
    role: "",
    year: "",
    specialisation: "",
    course: "",
  };
  // const [courseName, setCourseName] = useState([]);
  const [yearList, setYearList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [values, setValues] = useState(initialValue);
  const [edit, setEdit] = useState(false);
  const [detailsCheck, setDetailsCheck] = useState(initialValue);
  const [changed, setChanged] = useState(false);
  const token = Cookies.get("token");
  const { theme, toggleTheme } = useTheme();
  const [roleList, setRoleList] = useState([
    { key: "Student", name: "Student" },
    { key: "Working Professional", name: "Working Professional" },
  ]);
  const [specialisationList, setSpecialisationList] = useState([
    { key: "Orthopedics", name: "Orthopedics" },
    { key: "Surgery", name: "Surgery" },
    { key: "Radiology", name: "Radiology" },
    { key: "Dermatology", name: "Dermatology" },
    { key: "Paediatrics", name: "Paediatrics" },
  ]);

  const handleChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    if (JSON.stringify(values) !== JSON.stringify(detailsCheck)) {
      setChanged(true);
    } else {
      setChanged(false);
    }
    setValues({ ...values, [name]: value });
  };

  const handleClickEdit = (e) => {
    e.preventDefault();
    setEdit((prev) => !prev);
    if (userData) {
      const initialValue = {
        role: userData?.user?.role || "",
        year: userData?.user?.year || "",
        specialisation: userData?.user?.specialisation || "",
        course: userData?.course_name || "",
      };
      setValues(initialValue);
      setDetailsCheck(initialValue);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (changed) {
        const userdata = {
          year: values.year,
          specialisation: values.specialisation,
        };
        const res = await updateUserDetails(token, userdata);
        handleRefresh();
        return res;
      } else {
        if (nameError) {
          setNameError("Required !");
        }
      }
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  // const fetchCourseList = async () => {
  //   setIsLoading(true);
  //   try {
  //     const courseData = await getCourseList();
  //     const data = await courseData.json();
  //     setCourseName(data);
  //     return data;
  //   } catch (error) {
  //     return error;
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // useEffect(() => {
  //   fetchCourseList();
  // }, []);

  const fetchYearList = async () => {
    setIsLoading(true);
    try {
      const yearList = await getYearList(userData?.user?.course);
      const data = await yearList.json();
      setYearList(data);
      return data;
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (userData) {
      const initialValue = {
        role: userData?.user?.role || "",
        year: userData?.user?.year || "",
        specialisation: userData?.user?.specialisation || "",
        course: userData?.course_name || "",
      };
      setValues(initialValue);
      setDetailsCheck(initialValue);
    }
  }, []);

  useEffect(() => {
    fetchYearList();
  }, []);

  useEffect(() => {
    if (JSON.stringify(values) !== JSON.stringify(detailsCheck)) {
      setChanged(true);
    } else {
      setChanged(false);
    }
  }, [values]);

  return isLoading ? (
    <Loader />
  ) : (
    <div className="academic-information-container">
      {/* A college sets its students' academic details (QA R28); the backend ignores changes. */}
      {!userData?.college_managed && (
      <div className="edit-box w-100 d-flex">
        <button
          className="d-flex-al gap-8 cursor-ptr"
          onClick={(e) => handleClickEdit(e)}
        >
          {edit ? (
            <Image
              src={theme === "dark" ? closeIconDark : closeIcon}
              alt="alt"
              width={16}
              height={16}
            />
          ) : (
            <Image
              src={theme === "dark" ? EditIconDark : EditIcon}
              alt="alt"
              width={16}
              height={16}
            />
          )}
          {edit ? "Close" : "Edit"}
        </button>
      </div>
      )}
      <div className="academic-details d-flex-col">
        <form className="academic-form d-flex-col" onSubmit={handleSubmit}>
          <div className="w-100 d-flex-col">
            <label htmlFor="position">Role</label>
            <input
              type="text"
              name="course"
              className="input"
              onChange={handleChange}
              value={values.role}
              disabled
            />
            {/* <select
              name='position'
              value={values.position}
              className='select-input'
              onChange={handleChange}
              disabled={edit ? false : true}
            >
              <option value={''} className='default-select'>
                Select
              </option>
              <option value={'student'}>Student</option>
              <option value={'workingProfessional'}>
                Working Professional
              </option>
            </select> */}
          </div>
          <div className="w-100 d-flex-col">
            <label htmlFor="year">Current Year</label>
            <CommonDropdown
              options={yearList}
              onChange={handleChange}
              value={values.year}
              disabled={edit ? false : true}
              name="year"
              placeholder="Select"
              optionLabelKey="name"
              optionValueKey="key"
              className="select-input w-100"
            />

            {/* <select
              name='year'
              className='select-input'
              onChange={handleChange}
              value={values.year}
              disabled={edit ? false : true}
            >
              <option value={''} className='default-select'>
                Select
              </option>
              {yearList?.map((val) => (
                <option value={val?.key} key={val?.key}>
                  {val?.name}
                </option>
              ))}
            </select> */}
          </div>
          <div className="w-100 d-flex-col">
            <label htmlFor="specialisation">Specialisation</label>
            <CommonDropdown
              options={specialisationList}
              onChange={handleChange}
              value={values.specialisation}
              disabled={edit ? false : true}
              name="specialisation"
              placeholder="Select"
              optionLabelKey="name"
              optionValueKey="key"
              className="select-input w-100"
            />
            {/* <select
              name='specialisation'
              className='select-input'
              onChange={handleChange}
              value={values.specialisation}
              disabled={edit ? false : true}
            >
              <option value={''} className='default-select'>
                Select
              </option>
              <option value={'Orthopedics'}>Orthopedics</option>
              <option value={'General surgery'}>General surgery</option>
              <option value={'Radiology'}>Radiology</option>
              <option value={'Paediatrics'}>Paediatrics</option>
              <option value={'Dermatology'}>Dermatology</option>
            </select> */}
          </div>
          <div className="select-input-section d-flex-col">
            <label htmlFor="course">Course</label>
            {/* <CommonDropdown
              options={courseList}
              onChange={handleChange}
              value={values.course}
              disabled={edit ? false : true}
              name='course'
              placeholder='Select'
              optionLabelKey='name'
              optionValueKey='key'
              className='select-input w-100'
            /> */}
            <input
              type="text"
              name="course"
              className="input"
              onChange={handleChange}
              value={values.course}
              disabled
            />
            {/* <option value={''} className='default-select'>
                Select
              </option>
              {courseList?.map((val) => (
                <option value={val?.key} key={val?.key}>
                  {val?.name}
                </option>
              ))} */}
            {/* </input> */}
          </div>
          {edit && changed ? (
            <div className="select-input-section d-flex-col">
              <button
                className="submit-information d-flex-al gap-8 cursor-ptr"
                type="submit"
              >
                <Image
                  src={saveActiveIcon}
                  alt="saveActive"
                  height={16}
                  width={16}
                />
                Save
              </button>
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
};

export default AcademicInformation;

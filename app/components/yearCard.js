// "use client";

// import "../styles/scss/components/yearCard.scss";
// import dynamic from "next/dynamic";
// const SecondHeader = dynamic(() => import("./secondHeader"), { ssr: false });
// import { usePathname, useRouter } from "next/navigation";
// import { useEffect, useState } from "react";
// import { getCourseName } from "../helper/apicalls/signUp";
// import Cookies from "js-cookie";
// import { getYearUserDetails } from "../helper/apicalls/course";

// const YearCard = ({ data }) => {
//   const path = usePathname();
//   const cookieCourse = Cookies.get("course");
//   const token = Cookies.get("token");

//   const router = useRouter();
//   const [filteredData, setFilteredData] = useState([]);

//   const handleclick = (ind) => {
//     router.push(`${path}/${ind}`);
//   };

//   const getCourseNameFunc = async () => {
//     try {
//       const res = await getCourseName(cookieCourse);
//       const courseNameData = await res.json();
//       localStorage.setItem("courseName", courseNameData[0].name);
//     } catch (error) {
//       console.error(error);
//     }
//   };

//   const getUserData = async (token) => {
//     try {
//       const res = await getYearUserDetails(token);
//       const userData = await res.json();
//       const userYearKey = userData?.user?.year;
//       if (userYearKey) {
//         const matchedYear = data?.find((y) => y.key === userYearKey);
//         const userFilterYear = localStorage?.getItem("yearKey");
//         if (!userFilterYear) {
//           localStorage.setItem("yearKey", userYearKey);
//         }
//         setFilteredData(matchedYear ? [matchedYear] : []);
//       } else {
//         setFilteredData([]);
//       }
//     } catch (error) {
//       console.error(error);
//       setFilteredData([]);
//     }
//   };

//   useEffect(() => {
//     const courseName = localStorage.getItem("courseName");
//     if (!courseName && cookieCourse) getCourseNameFunc();

//     if (token) {
//       getUserData(token);
//     } else {
//       setFilteredData(data || []);
//     }
//   }, []);

//   return (
//     <>
//       <SecondHeader />
//       <div className="year-card-container">
//         {filteredData?.map((val, ind) => (
//           <div
//             className="row-card"
//             key={ind}
//             onClick={() => handleclick(val.key)}>
//             <div className="row-card-icon">{ind + 1}</div>
//             <div className="row-card-content">
//               <div className="row-card-content1">{val?.name}</div>
//               <div className="row-card-content2">
//                 {val?.subject_count} Subjects
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>
//     </>
//   );
// };

// export default YearCard;

"use client";

import "../styles/scss/components/yearCard.scss";
import dynamic from "next/dynamic";
const SecondHeader = dynamic(() => import("./secondHeader"), { ssr: false });
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { getCourseName } from "../helper/apicalls/signUp";
import Cookies from "js-cookie";

const YearCard = ({ data }) => {
  const path = usePathname();
  const cookieCourse = Cookies.get("course");

  const router = useRouter();
  const handleclick = (ind) => {
    router.push(`${path}/${ind}`);
  };
  const getCourseNameFunc = async () => {
    try {
      const res = await getCourseName(cookieCourse);
      const courseNameData = await res.json();
      localStorage.setItem("courseName", courseNameData[0].name);
    } catch (error) {
      return error;
    }
  };

  useEffect(() => {
    const courseName = localStorage.getItem("courseName");

    if (!courseName && cookieCourse) {
      getCourseNameFunc();
    }
  }, []);

  return (
    <>
      <SecondHeader />
      <div className="year-card-container">
        {data?.length > 0
          ? data?.map((val, ind) => (
              <div
                className="row-card"
                key={ind}
                onClick={() => handleclick(val.key)}>
                <div className="row-card-icon">{ind + 1}</div>
                <div className="row-card-content">
                  <div className="row-card-content1">{val?.name}</div>
                  <div className="row-card-content2">
                    {val?.subject_count} Subjects
                  </div>
                </div>
              </div>
            ))
          : ""}
      </div>
    </>
  );
};

export default YearCard;

// import React from "react";
// import dynamic from "next/dynamic";
// import "../styles/scss/components/yearOverview.scss";
// import { ActivityCalendar } from "react-activity-calendar";

// // const ActivityCalendar = dynamic(
// //   () => import("react-activity-calendar").then((mod) => mod.default),
// //   { ssr: false }
// // );

// const colourTheme = {
//   dark: ["#ffffff", "#E8FFF0", "#9FF4CB", "#2EC18D", "#00A575"],
// };

// const convertToISODate = (date) => {
//   const [day, month, year] = date.split("-");
//   return `${year}-${month}-${day}`;
// };

// const YearOverview = ({ data }) => {
//   const formattedData = data?.map((item) => ({
//     date: convertToISODate(item?.date),
//     count: item?.hours,
//     level: item?.level,
//   }));

//   const allMonths = [
//     "01",
//     "02",
//     "03",
//     "04",
//     "05",
//     "06",
//     "07",
//     "08",
//     "09",
//     "10",
//     "11",
//     "12",
//   ];

//   const monthsWithData = formattedData?.reduce(
//     (value, { date, count, level }) => {
//       const month = date?.split("-")[1];
//       if (!value[month]) value[month] = [];
//       value[month]?.push({ date, count, level });
//       return value;
//     },
//     {}
//   );

//   const completeData = allMonths
//     ?.map((month) => {
//       if (monthsWithData && monthsWithData[month]) {
//         return monthsWithData[month];
//       }
//       return [{ date: `2025-${month}-01`, count: 0, level: 0 }];
//     })
//     .flat();

//   return (
//     <div className='year-overview-main d-flex-col'>
//       <div className='year-overview-header'>
//         <span className='year-overview-header-text'>Year-Level Overview</span>
//       </div>
//       <div className='year-overview-body d-flex-col gap-8'>
//         <div className='year-overview-body-bottom'>
//           <ActivityCalendar
//             data={completeData}
//             blockSize={14}
//             blockMargin={8}
//             blockRadius={4}
//             fontSize={14}
//             theme={colourTheme}
//             labels={{
//               months: [
//                 "Jan",
//                 "Feb",
//                 "Mar",
//                 "Apr",
//                 "May",
//                 "Jun",
//                 "Jul",
//                 "Aug",
//                 "Sep",
//                 "Oct",
//                 "Nov",
//                 "Dec",
//               ],
//               weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
//               totalCount: "{{count}} contributions in {{year}}",
//             }}
//             hideTotalCount
//             showWeekdayLabels={[
//               "sun",
//               "mon",
//               "tue",
//               "wed",
//               "thu",
//               "fri",
//               "sat",
//             ]}
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default YearOverview;

import { ActivityCalendar } from "react-activity-calendar";
import { eachDayOfInterval, format, parseISO } from "date-fns";
import "../styles/scss/components/yearOverview.scss";

const colourTheme = {
  light: ["#ffffff", "#E8FFF0", "#9FF4CB", "#2EC18D", "#00A575"],
  dark: ["#ffffff", "#E8FFF0", "#9FF4CB", "#2EC18D", "#00A575"],
};

const convertToISODate = (date) => {
  const [day, month, year] = date.split("-");
  return `${year}-${month}-${day}`;
};

const generateCompleteData = (year, existingDataMap) => {
  const days = eachDayOfInterval({
    start: new Date(`${year}-01-01`),
    end: new Date(`${year}-12-31`),
  });

  return days.map((day) => {
    const dateStr = format(day, "yyyy-MM-dd");
    return (
      existingDataMap[dateStr] || {
        date: dateStr,
        count: 0,
        level: 0,
      }
    );
  });
};

const getYearFromData = (data) => {
  for (const item of data) {
    if (item?.date) {
      const isoDate = convertToISODate(item.date);
      return parseISO(isoDate).getFullYear();
    }
  }
  return new Date().getFullYear();
};

const YearOverview = ({ data }) => {
  const formattedData =
    data?.map((item) => ({
      date: convertToISODate(item?.date),
      count: item?.hours,
      level: item?.level,
    })) || [];

  const dataMap = formattedData.reduce((acc, curr) => {
    acc[curr.date] = curr;
    return acc;
  }, {});

  const displayYear = getYearFromData(data);

  const completeData = generateCompleteData(displayYear, dataMap);

  return (
    <div className="year-overview-main d-flex-col">
      <div className="year-overview-header">
        <span className="year-overview-header-text">Year-Level Overview</span>
      </div>
      <div className="year-overview-body d-flex-col gap-8">
        <div className="year-overview-body-bottom">
          <ActivityCalendar
            data={completeData}
            blockSize={14}
            blockMargin={8}
            blockRadius={4}
            fontSize={14}
            theme={colourTheme}
            labels={{
              months: [
                "Jan",
                "Feb",
                "Mar",
                "Apr",
                "May",
                "Jun",
                "Jul",
                "Aug",
                "Sep",
                "Oct",
                "Nov",
                "Dec",
              ],
              weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
              totalCount: "{{count}} contributions in {{year}}",
            }}
            hideTotalCount
            showWeekdayLabels={[
              "sun",
              "mon",
              "tue",
              "wed",
              "thu",
              "fri",
              "sat",
            ]}
          />
        </div>
      </div>
    </div>
  );
};

export default YearOverview;

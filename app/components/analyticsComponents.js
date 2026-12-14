import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import "../styles/scss/components/analyticsComponents.scss";
const RadialCharts = dynamic(() => import("./analyticsRadialCharts"), {
  ssr: false,
});
const DashboardBarChart = dynamic(() => import("./analyticsBarCharts"), {
  ssr: false,
});
const CalenderComp = dynamic(() => import("./analyticsCalender"), {
  ssr: false,
});
const TimeSpent = dynamic(() => import("./timeSpent"), { ssr: false });
const CompletionOverviewChart = dynamic(
  () => import("./completionOverviewChart"),
  { ssr: false }
);
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import goToLocationIcon from "../../public/assests/svg/goToLocationIcon.svg";
import Cookies from "js-cookie";
import { usePathname } from "next/navigation";

const AnalyticsComponents = ({ analyticsData }) => {
  const progressbardata = [
    { data: 25, label: "Lessons Completed" },
    { data: 25, label: "MCQs Completed" },
    { data: 25, label: "Test Series Completed" },
  ];
  const institution = localStorage?.getItem("institution");
  const path = usePathname();
  const cookieCourse = Cookies.get("course");
  const pathnames = path?.split("/").filter((val) => val != "");
  const url = `/${institution}/learn/${
    cookieCourse ? cookieCourse : pathnames[2]
  }`;
  return (
    <div className="analytics-charts-main-container w-100 d-flex-col gap-16 ">
      <div className="analytics-page-heading-name-wrapper">
        <p className="learning-progress-para">Learning Progress</p>
        <div className="go-to-learn-container d-flex gap-8">
          <Link href={url} className="go-to-learn-link">
            Go to Learn
          </Link>
          <Image src={goToLocationIcon} alt="alt" width={16} height={16} />
        </div>
      </div>
      <div className="analytics-page-chart-calender-wrapper">
        <div className="analytics-lesson-completion-chart-wrapper">
          <p className="chart-completion-paragraph">Completion Overview</p>
          <div className="dashboard-analytics-lesson-completion-radial-bar-chart-wrapper">
            <RadialCharts />
            <DashboardBarChart />
            <CompletionOverviewChart />
          </div>
          <div className="analytics-progress-bar-wrapper">
            <Stack
              className="progressbar-main-wrapper"
              spacing={0.8}
              sx={{ flex: 1 }}>
              {progressbardata.map((data, key) => {
                return (
                  <div className="Progressbar-wrapper" key={key}>
                    <p className="progressbar-para">{data.label}</p>
                    <LinearProgress
                      className="progress-bars"
                      variant="determinate"
                      value={data.data}
                    />
                  </div>
                );
              })}
            </Stack>
          </div>
        </div>
        <div className="analytics-page-calender-wrapper">
          <div className="analytics-page-calender-first-container">
            <CalenderComp />
          </div>
          <div className="analytics-page-calender-second-container">
            <TimeSpent analyticsData={analyticsData} />
          </div>
        </div>
      </div>
    </div>
  );
};
export default AnalyticsComponents;

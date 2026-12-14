"use client";
import "../styles/scss/components/analyticsExamPreparation.scss";
import Link from "next/link";
import Image from "next/image";
import goToLocationIcon from "../../public/assests/svg/goToLocationIcon.svg";
import Cookies from "js-cookie";
import { usePathname } from "next/navigation";

const ExamPreparation = () => {
  const data = [
    { id: 1, value: "Subtopic 1 (Test Series)" },
    { id: 2, value: "Subtopic 2 (MCQ)" },
    { id: 3, value: "Subtopic 3 (MCQ)" },
  ];
  const leaderboardData = [
    { id: 1, value: "Your rank (City)" },
    { id: 2, value: "Your rank (Global)" },
  ];
  const path = usePathname();
  const cookieCourse = Cookies.get("course");
  const pathnames = path?.split("/").filter((val) => val != "");
  const institution = localStorage?.getItem("institution");

  const url = `/${institution}/learn/${
    cookieCourse ? cookieCourse : pathnames[2]
  }`;
  return (
    <div className="Exam-preparation-main-wrapper d-flex-col gap-16">
      <div className="analytics-page-exam-heading-name-wrapper">
        <p className="learning-progress-para">Exam Preparation</p>
        <div className="go-to-learn-container d-flex gap-8">
          <Link href={url} className="go-to-learn-link">
            Go to Learn
          </Link>
          <Image src={goToLocationIcon} alt="alt" width={16} height={16} />
        </div>
      </div>
      <div className=" exam-preparation-score-leaderboard-main-wrapper d-flex gap-16">
        <div className="exam-preparation-recent-score-wrapper">
          <p className="exam-preparation-recent-score-para">
            Recent test scores
          </p>
          <div className="exam-preparation-recent-score-cards-main-wrapper">
            {data.map((item) => {
              return (
                <Link href={url} key={item.id}>
                  <div
                    key={item.id}
                    className="exam-preparation-recent-score-card">
                    <p className="exam-preparation-recent-score-card-para">
                      {item.value}
                    </p>
                    <div className="go-to-learn-container d-flex gap-8">
                      <div className="go-to-learn-link">Learn</div>
                      <Image
                        src={goToLocationIcon}
                        alt="alt"
                        width={16}
                        height={16}
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
        <div className="exam-preparation-leaderboard-wrapper">
          <p className="exam-preparation-recent-score-para">Leaderboard</p>
          <div className="exam-preparation-recent-score-cards-main-wrapper">
            {leaderboardData.map((item) => {
              return (
                <div
                  key={item.id}
                  className="exam-preparation-recent-score-card">
                  <p className="exam-preparation-recent-score-card-para">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
export default ExamPreparation;

import dynamic from "next/dynamic";
import Image from "next/image";
import "../styles/scss/components/stageFlowCards.scss";
import GoToLocationIcon from "../../public/assests/svg/goToLocationIcon.svg";
import Cookies from "js-cookie";

import Link from "next/link";
const StageFlowCard = dynamic(() => import("../components/stageFlowCard"), {
  ssr: false,
});

const StageFlowCards = ({ dashboardData }) => {
  const cookieCourse = Cookies.get("course");
  const institution = localStorage.getItem("institution");

  return dashboardData?.length > 0 ? (
    <div className="contine-learn d-flex-col">
      <div className="stage-flow-cards-header d-flex-full">
        <span className="stage-flow-cards-header-text">Continue Learning </span>
      </div>

      <div className="stage-flow-cards-main-container d-flex gap-16">
        {Array.isArray(dashboardData) ? (
          dashboardData.map((val, key) => <StageFlowCard key={key} val={val} />)
        ) : dashboardData ? (
          <StageFlowCard val={dashboardData} />
        ) : null}
      </div>
    </div>
  ) : (
    <div className="contine-learn d-flex-col">
      <div className="stage-flow-cards-header">
        <span className="stage-flow-cards-header-text">Continue Learning </span>
      </div>
      <div className="stage-flow-cards-main-container-no-data d-flex-col gap-8">
        <span>Go to lesson to start learning.</span>
        <div className="stage-flow-start-learning-container d-flex-al gap-8">
          <Link href={`/${institution}/learn/${cookieCourse}`}>
            Start Learning
          </Link>
          <Image src={GoToLocationIcon} alt="alt" width={16} height={16} />
        </div>
      </div>
    </div>
  );
};

export default StageFlowCards;

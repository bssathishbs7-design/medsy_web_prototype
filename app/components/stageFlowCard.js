import dynamic from "next/dynamic";
import Image from "next/image";

import Link from "next/link";
const ToolTipAndLink = dynamic(() => import("./toolTipAndLink"), {
  ssr: false,
});

import "../styles/scss/components/stageFlowCard.scss";
import GoToLocationIcon from "../../public/assests/svg/goToLocationIcon.svg";
import { useRouter } from "next/navigation";

const StageFlowCard = ({ val }) => {
  const router = useRouter();

  const handleClickContinueLearning = (e, val) => {
    e.stopPropagation();
    Cookies.set("pageId", val[`${current_layer}_page`]?.layer3_page);
    router.push(`/learn${val?.path}`);
  };

  const institution = localStorage?.getItem("institution");
  return (
    <div className="stage-flow-cards-container d-flex-col cursor-ptr gap-8">
      <span className="topic-text">
        <ToolTipAndLink value={val?.topic_name} />
      </span>
      <div
        className="go-to-loacation-container"
        onClick={(e) => handleClickContinueLearning(e, val)}>
        {/* <span className='subtopic-text'>{val?.topic_name}</span> */}
        {/* <div className="go-location-container d-flex gap-8">
          <Link href={`/learn/${val?.path}`} className="go-to-location-link">
            Continue Learning
          </Link>
          <Image src={GoToLocationIcon} alt="alt" width={16} height={16} />
        </div> */}
        <Link
          href={`/${institution}/learn/${val?.path}`}
          className="go-location-container d-flex gap-8"
          style={{ textDecoration: "none" }}>
          <span className="go-to-location-link">Continue Learning</span>
          <Image src={GoToLocationIcon} alt="alt" width={16} height={16} />
        </Link>
      </div>
    </div>
  );
};

export default StageFlowCard;

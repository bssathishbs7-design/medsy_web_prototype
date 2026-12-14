import dynamic from "next/dynamic";
const AdaptiveLearningWrapper = dynamic(() =>
  import("../../../components/adaptiveLearningWrapper")
);
const Loader = dynamic(() => import("../../../loading"));

const AdaptiveLearning = () => {
  return (
    <div className="active-recall-page-container">
      <AdaptiveLearningWrapper />
    </div>
  );
};

export default AdaptiveLearning;

import dynamic from "next/dynamic";
import MyAssessmentComponent from "../../../components/myAssessmentComponent";

const Loader = dynamic(() => import("../../../loading"));

let isLoading = false;

const MyAssessment = () => {
  return (
    <>
      {isLoading && <Loader />}
      <div className="my-assessment-page-container">
        <MyAssessmentComponent />
      </div>
    </>
  );
};

export default MyAssessment;

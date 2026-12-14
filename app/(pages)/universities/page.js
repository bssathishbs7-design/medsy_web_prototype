import dynamic from "next/dynamic";
import "../../styles/scss/university.scss";
import UniversityCards from "../../components/universityCards";

const UniversityPage = () => {
  return (
    <div className="university-page-container">
      <UniversityCards />
    </div>
  );
};

export default UniversityPage;

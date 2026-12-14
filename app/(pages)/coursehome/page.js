import dynamic from "next/dynamic";
const CoursePageContent = dynamic(()=>import("../../components/coursePageContent")) ;
import "../../styles/scss/coursehome.scss";

const CoursePage = () => {
  return (
    <div className="course-page-container">
      <CoursePageContent />
    </div>
  );
};

export default CoursePage;

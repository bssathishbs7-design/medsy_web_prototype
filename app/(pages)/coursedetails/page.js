import dynamic from "next/dynamic";
const CourseDetailsContent = dynamic(()=>import("../../components/courseDetailsContent")) ;

const CourseDetailsPage = () => {
  return (
    <div className="course-details-container">
      <CourseDetailsContent />
    </div>
  );
};

export default CourseDetailsPage;

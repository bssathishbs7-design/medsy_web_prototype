import dynamic from "next/dynamic";
import "../../../styles/scss/institutions.scss";
import InstitutionCards from "../../../components/institutionCards";

const InstitutionPage = () => {
  return (
    <div className="institution-page-container">
      <InstitutionCards />
    </div>
  );
};

export default InstitutionPage;

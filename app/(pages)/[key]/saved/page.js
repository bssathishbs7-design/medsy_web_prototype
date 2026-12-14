import dynamic from "next/dynamic";
const Loader = dynamic(() => import("../../../loading"));
const SavedWrapper = dynamic(() => import("../../../components/savedWrapper"));
import "../../../styles/scss/savedPage.scss";

let isLoading = false;

const page = () => {
  return (
    <>
      {isLoading && <Loader />}
      <div className="saved-page">
        <SavedWrapper />
      </div>
    </>
  );
};

export default page;

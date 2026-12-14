import dynamic from "next/dynamic";
const Loader = dynamic(() => import("../../../loading"));
const NotesWrapper = dynamic(() => import("../../../components/notesWrapper"));
import "../../../styles/scss/notesPage.scss";

let isLoading = false;

const page = () => {
  return (
    <>
      {isLoading && <Loader />}
      <div className="notes-page">
        <NotesWrapper />
      </div>
    </>
  );
};

export default page;

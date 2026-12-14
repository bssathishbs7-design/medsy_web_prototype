import "../styles/scss/components/mcqHeader.scss";
const McqHeader = ({ pageType, pageName, handle }) => {
  return (
    <div
      className={`mcq-header ${
        handle && handle.active ? "hide-mcq-header" : ""
      }`}>
      <div className="mcq-title">
        <p>
          {pageType === "exam"
            ? pageName?.length > 0
              ? pageName
              : "EXAM"
            : "MCQ"}
        </p>
      </div>
      <div className="mcq-collapse">
        {/* <button>
          <Image src={collapseIconRight} width={16} height={16} alt='' />
          <span>Collapse</span>
        </button> */}
      </div>
    </div>
  );
};

export default McqHeader;

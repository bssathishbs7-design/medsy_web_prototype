import dynamic from "next/dynamic";
const ActiveRecallWrapper = dynamic(() =>
  import("../../../components/activeRecallWrapper")
);
const Loader = dynamic(() => import("../../../loading"));

let isLoading = false;

const ActiveRecallPage = () => {
  return (
    <>
      {isLoading && <Loader />}
      <div className="active-recall-page-container">
        <ActiveRecallWrapper />
      </div>
    </>
  );
};

export default ActiveRecallPage;

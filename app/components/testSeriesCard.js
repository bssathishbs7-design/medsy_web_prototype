import Cookies from "js-cookie";

const TestSeriesCard = ({
  setisTestCardClicked,
  componentsPermissionData,
  setsubscriptionOpen,
  testSeriesOverAllMarks,
  settestSeriesCardIndex,
  settestSeriesCompletionData,
  setOpenLoginIndicationPopup,
  setisShowAnswersClicked,
  setisCompleted,
  testSeriesCompletionData,
}) => {
  const isHavePermission = componentsPermissionData?.some(
    (val) => val?.name == "Test_Series"
  );

  const token = Cookies.get("token");

  const handleClick = (key) => {
    if (!token) {
      setOpenLoginIndicationPopup(true);
      return;
    }
    if (!isHavePermission) {
      setsubscriptionOpen(true);
      return;
    }

    // setisShowAnswersClicked(false);
    setisCompleted(testSeriesCompletionData?.id ? true : false);
    // setisGenerateBtnClicked(false);
    // settestSeriesCompletionData({});
    // settestSeriesData([]);
    settestSeriesCardIndex(key);
    setisTestCardClicked(true);
    setisShowAnswersClicked(!testSeriesCompletionData?.id ? true : false);
  };

  return (
    <>
      <div
        className="test-series-card cursor-ptr"
        onClick={() => handleClick(testSeriesOverAllMarks?.length - 1)}
        key={0}>
        <span>Test Series 1</span>
      </div>
      {testSeriesOverAllMarks?.length > 0 &&
        testSeriesOverAllMarks?.slice(1)?.map((val, key) => {
          return (
            <div
              className="test-series-card cursor-ptr"
              onClick={() => handleClick(key)}
              key={key}>
              <span>Test Series {key + 2}</span>
            </div>
          );
        })}
    </>
  );
};

export default TestSeriesCard;

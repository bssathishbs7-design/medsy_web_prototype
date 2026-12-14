import "../styles/scss/components/activityDate.scss";
import dynamic from "next/dynamic";
const CalenderComp = dynamic(()=>import("./analyticsCalender"),{ssr:false}) ;


const ActivityDate = ({ data, Activestreak }) => {
  const activeDates = data?.map((item) => {
    const [day, month, year] = item?.date?.split("-");
    return `${year}-${month}-${day}`;
  });

  return (
    <div className='activity-date-main d-flex-col'>
      <div className='activity-date-header'>
        <span className='activity-date-header-text'>Activity Consistency</span>
      </div>
      <div className='activity-date-body d-flex-col gap-8'>
        <div className='activity-date-body-top'>
          <CalenderComp activeDates={activeDates} />
        </div>
        <div className='activity-date-body-bottom d-flex-al '>
          <span className='activity-date-bottom-text'>Active streak</span>
          <span className='activity-day-bottom-text cursor-ptr'>
            {Activestreak} days
          </span>
        </div>
      </div>
    </div>
  );
};

export default ActivityDate;

import dynamic from 'next/dynamic';
import '../../styles/scss/report.scss';
const ReportProblem  = dynamic(()=>import('../../components/reportProblem'));

const Report = () => {
  return (
    <div className='report-problem-server d-flex-col'>
      <ReportProblem />
    </div>
  );
};

export default Report;

import dynamic from "next/dynamic";
import "../../../styles/scss/support.scss";
const SupportVideoContent = dynamic(() =>
  import("../../../components/supportVideoContent")
);
const SupportContent = dynamic(() =>
  import("../../../components/supportContent")
);
const SupportFAQ = dynamic(() => import("../../../components/supportFaq"));
const SupportAnnouncement = dynamic(() =>
  import("../../../components/supportAnnouncement")
);
const Support = () => {
  return (
    <div className="support-page-main-wrapper d-flex">
      <div className="support-page-video-content-wrapper d-flex-col gap-16">
        {/* <SupportVideoContent /> */}
        <SupportContent />
        {/* <SupportFAQ /> */}
      </div>
      {/* <SupportAnnouncement /> */}
    </div>
  );
};
export default Support;

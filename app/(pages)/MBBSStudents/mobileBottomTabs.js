"use client";

import Image from "next/image";
import "../../styles/scss/components/mobileBottomTabs.scss";

const tabs = [
  {
    id: 0,
    activeIcon: "/assests/svg/marketingHomeSelected.svg",
    inactiveIcon: "/assests/svg/marketingHome.svg",
  },
  {
    id: 1,
    activeIcon: "/assests/svg/marketingStudentDemoSelected.svg",
    inactiveIcon: "/assests/svg/marketingStudentDemo.svg",
  },
  {
    id: 2,
    activeIcon: "/assests/svg/marketingTestimonialSelected.svg",
    inactiveIcon: "/assests/svg/marketingTestimonial.svg",
  },
  {
    id: 3,
    activeIcon: "/assests/svg/marketingWhyChooseSelected.svg",
    inactiveIcon: "/assests/svg/marketingWhyChoose.svg",
  },
  {
    id: 4,
    activeIcon: "/assests/svg/marketingFeaturesSelected.svg",
    inactiveIcon: "/assests/svg/marketingFeatures.svg",
  },
  {
    id: 5,
    activeIcon: "/assests/svg/marketingPricingSelected.svg",
    inactiveIcon: "/assests/svg/marketingPricing.svg",
  },
  {
    id: 6,
    activeIcon: "/assests/svg/marketingSupportSelected.svg",
    inactiveIcon: "/assests/svg/marketingSupport.svg",
  },
];

const MobileBottomTabs = ({ activeTab, scrollToSection }) => {
  return (
    <div className="mobile-bottom-tabs">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className={`tab-item ${activeTab === tab.id ? "active" : ""}`}
          onClick={() => scrollToSection(tab.id)}
        >
          <Image
            src={activeTab === tab.id ? tab.activeIcon : tab.inactiveIcon}
            alt="tab icon"
            width={24}
            height={24}
          />
        </div>
      ))}
    </div>
  );
};

export default MobileBottomTabs;

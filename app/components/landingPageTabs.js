"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import "../styles/scss/common/commonLandingPageHeader.scss";

const LandingPageTabs = () => {
  const tabs = ["For Student", "For Institution"];
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialTab = Number(searchParams.get("tab")) || 0;
  const [activeTab, setActiveTab] = useState(initialTab);

  const pathname = usePathname();

  const handleTabClick = (e, index) => {
    e.preventDefault();
    setActiveTab(index);
    if (pathname !== "/") {
      router.push(`/?tab=${index}`);
    } else {
      const newUrl = `?tab=${index}`;
      router.replace(newUrl, { scroll: false });
    }
  };

  useEffect(() => {
    const queryTab = Number(searchParams.get("tab"));
    if (!isNaN(queryTab) && queryTab !== activeTab) {
      setActiveTab(queryTab);
    }
  }, [searchParams]);

  return (
    <div className="header-tabs-container">
      {tabs.map((tab, index) => (
        <button
          key={index}
          onClick={(e) => handleTabClick(e, index)}
          className={`normal-header-tab ${
            activeTab === index ? "active-header-tab" : ""
          }`}
        >
          {tab}
        </button>
      ))}
      <span
        className={`tab-indicator ${`tab-indicator-${activeTab}`}`}
        style={{ transform: `translateX(${activeTab * 100}%)` }}
      />
    </div>
  );
};

export default LandingPageTabs;

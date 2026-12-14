"use client";

import "../../styles/scss/components/mobileMarketing.scss";
import { useRef, useState, useEffect } from "react";
import MobileBottomTabs from "./mobileBottomTabs";

import MobileFAQSection from "./mobileFAQSection";
import MobileFeaturesSection from "./mobileFeaturesSection";
import MobileComparisonSection from "./mobileComparisonSection";
import MobileTestimonialsSection from "./mobileTestimonialsSection";
import MobilePricingSection from "./mobilePricingSection";
import MobileDemoSection from "./mobileDemoSection";
import MobileHeroSection from "./mobileHeroSection";

const MobileMarketingPage = () => {
  const sectionsRef = useRef([]);
  const [activeTab, setActiveTab] = useState(0);

  const scrollToSection = (index) => {
    setActiveTab(index);

    const element = sectionsRef.current[index];
    const headerOffset = 72;

    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });
  };

  //bottom scroll
  useEffect(() => {
    const sections = sectionsRef.current;

    const headerOffset = 72;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = sections.findIndex(
              (section) => section === entry.target,
            );

            if (index !== -1) {
              setActiveTab(index);
            }
          }
        });
      },
      {
        rootMargin: `-${headerOffset}px 0px -80% 0px`,
        threshold: 0,
      },
    );

    sections.forEach((section) => {
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  //top scroll
  useEffect(() => {
    const handleScrollEvent = (e) => {
      const index = e.detail;

      setActiveTab(index);

      const element = sectionsRef.current[index];
      const headerOffset = 72;

      if (element) {
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition =
          elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    };

    window.addEventListener("marketing-scroll", handleScrollEvent);

    return () => {
      window.removeEventListener("marketing-scroll", handleScrollEvent);
    };
  }, []);

  return (
    <>
      <div className="mobile-marketing-page-main-container">
        <div ref={(el) => (sectionsRef.current[0] = el)}>
          <MobileHeroSection />
        </div>

        <div ref={(el) => (sectionsRef.current[1] = el)}>
          <MobileDemoSection />
        </div>

        <div ref={(el) => (sectionsRef.current[2] = el)}>
          <MobileTestimonialsSection />
        </div>

        <div ref={(el) => (sectionsRef.current[3] = el)}>
          <MobileComparisonSection />
        </div>

        <div ref={(el) => (sectionsRef.current[4] = el)}>
          <MobileFeaturesSection />
        </div>

        <div ref={(el) => (sectionsRef.current[5] = el)}>
          <MobilePricingSection />
        </div>

        <div ref={(el) => (sectionsRef.current[6] = el)}>
          <MobileFAQSection />
        </div>
      </div>

      <MobileBottomTabs
        activeTab={activeTab}
        scrollToSection={scrollToSection}
      />
    </>
  );
};

export default MobileMarketingPage;

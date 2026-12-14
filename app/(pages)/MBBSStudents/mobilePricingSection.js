"use client";

import { useState } from "react";
import "../../styles/scss/components/mobilePricingSection.scss";
import MobileCTASection from "./mobileCTASection";
import MarketingLearnMore from "./learnMoreDetails";

const plans = [
  {
    duration: "3 MONTHS",
    original: "4,999",
    price: "3,499",
    perDay: "38.88",
  },
  {
    duration: "12 MONTHS",
    original: "19,999",
    price: "7,999",
    perDay: "21.92",
    recommended: true,
    save: "₹12000",
  },
  {
    duration: "6 MONTHS",
    original: "9,999",
    price: "5,999",
    perDay: "33.33",
  },
  {
    duration: "15 MONTHS",
    original: "24,999",
    price: "8,999",
    perDay: "19.73",
  },
];

const whyMedsy = [
  {
    icon: "/assests/svg/marketingMask.svg",
    text: "Pay only for what you need - start, switch, or upgrade anytime.",
  },
  {
    icon: "/assests/svg/marketingCup.svg",
    text: "Daily cost as low as a cup of chai.",
  },
  {
    icon: "/assests/svg/marketingGift.svg",
    text: "Lifetime Access to NMC Aligned Learning Modules for free even post trial.",
  },
  {
    icon: "/assests/svg/marketingRocket.svg",
    text: "No risk,no commitment - explore all features for 7 days FREE.",
  },
];

const MobilePricingSection = () => {
  const [selectedIndex, setSelectedIndex] = useState(1);
  const [learnMoreModalOpen, setLearnMoreModalOpen] = useState(false);
  const [selectedWhyIndex, setSelectedWhyIndex] = useState(null);

  const [whyIndex, setWhyIndex] = useState(0);

  const visibleCards = 2;

  const nextWhy = () => {
    setWhyIndex((prev) =>
      prev + visibleCards >= whyMedsy.length ? 0 : prev + visibleCards,
    );
  };

  const prevWhy = () => {
    setWhyIndex((prev) =>
      prev - visibleCards < 0
        ? Math.max(whyMedsy.length - visibleCards, 0)
        : prev - visibleCards,
    );
  };

  return (
    <div className="marketing-mobile-pricing-container">
      {/* Top Offer Card */}
      <div className="free-trial-card">
        <div className="trial-heading">Start your Free Trial Today &</div>
        <div className="trial-sub-heading">
          Claim A Complete Backbone of MBBS
        </div>

        <div className="trial-sub-heading-module">
          NMC Aligned - Learning Modules <br />
          (All 19 Subjects)
        </div>

        <div className="trial-price">
          <span className="strike">₹12,999/-</span>
          <img
            className="trial-cross-img"
            src={"/assests/svg/marketingCrossIcon.svg"}
          ></img>
          <div className="free-access">Lifetime Free Access</div>
        </div>
      </div>

      <MobileCTASection />

      <div className="unlock-note-wrapper">
        <div className="unlock-note-img">
          <div>
            <img
              style={{ position: "relative", top: "5px" }}
              src={"/assests/svg/marketingLockOpenIcons.svg"}
            ></img>
            Once unlocked, they’re yours to keep forever – even if you cancel.
          </div>
        </div>
      </div>

      <div className="price-plan-label">
        <div className="price-plan-label-text">Price Plan</div>
      </div>

      <div className="pricing-heading">
        Choose the Plan <br />
        That Fits Your <span>MBBS Journey</span>
      </div>

      <div className="pricing-description">
        Whether you're starting 1st year or preparing for final exams, Medsy
        offers flexible plans - so you only pay for what you need
      </div>

      <div className="plan-details-title">Plan Details</div>

      <div className="plan-grid">
        {plans.map((plan, index) => (
          <div
            key={index}
            className={`plan-card ${selectedIndex === index ? "active" : ""}`}
            onClick={() => setSelectedIndex(index)}
          >
            <div className="duration">
              {plan.duration}
              {plan.recommended && (
                <span className="recommended">Recommended</span>
              )}
            </div>

            <div className="original">₹{plan.original}</div>
            <div className="active-price-wrapper">
              <div className={plan.save ? "active-price" : "price"}>
                <span>₹</span> {plan.price}
              </div>
              {plan.save && (
                <div className="per-day">(₹ {plan.perDay}/Day)</div>
              )}
            </div>

            {plan.save ? (
              <div className="save-text">
                Save <span>{plan.save}</span>
              </div>
            ) : (
              <div className="per-day">(₹ {plan.perDay}/Day)</div>
            )}
          </div>
        ))}
      </div>

      <div className="tax-note">
        *Taxes are calculated at the time of payment.
      </div>

      <div className="learn-more-btn-wrapper">
        <button
          onClick={() => setLearnMoreModalOpen(true)}
          className="learn-more-btn"
        >
          Learn More <img src={"/assests/svg/crossUpArrowIcon.svg"}></img>
        </button>
      </div>

      {/* Why Medsy */}
      <div className="why-medsy-wrapper">
        <div className="why-heading">Why Medsy</div>
        <div className="why-sub-heading">Plan Works For You</div>
        <img src={"/assests/svg/marketingUnderLIne.svg"}></img>
      </div>

      <div>
        <div className="why-slider-wrapper">
          <div className="why-cards-container">
            {whyMedsy.slice(whyIndex, whyIndex + 2).map((item, index) => {
              const actualIndex = whyIndex + index;

              return (
                <div
                  key={actualIndex}
                  className={`why-card ${
                    selectedWhyIndex === actualIndex ? "active" : ""
                  }`}
                  onClick={() => setSelectedWhyIndex(actualIndex)}
                >
                  <img className="why-icon" src={item.icon} />
                  <div className="why-text">{item.text}</div>
                </div>
              );
            })}
          </div>

          <button className="left-arrow" onClick={prevWhy}>
            <img src="/assests/svg/marketingLeftArrowIcon.svg" />
          </button>
          <button className="right-arrow" onClick={nextWhy}>
            <img src="/assests/svg/marketingRightArrowIcon.svg" />
          </button>
        </div>
      </div>

      <MobileCTASection />
      <MarketingLearnMore
        learnMoreModalOpen={learnMoreModalOpen}
        setLearnMoreModalOpen={setLearnMoreModalOpen}
      />
    </div>
  );
};

export default MobilePricingSection;

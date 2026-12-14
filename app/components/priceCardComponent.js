"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Typography } from "@mui/material";

const PriceCardComponent = ({ pricingData }) => {
  const years = Object.keys(pricingData || {});
  const defaultYear = (() => {
    if (years.includes("Fourth Year")) return "Fourth Year";
    return years[0] ?? "";
  })();

  const displayedPlans = useMemo(() => {
    const firstYearKey = Object.keys(pricingData || {})[0];
    return Array.isArray(pricingData?.[firstYearKey])
      ? pricingData[firstYearKey]
      : [];
  }, [pricingData]);

  return (
    <div className="marketing-pricing-section-wrapper">
      <div className="marketing-container">
        <div className="marketing-pricing-header">
          <div className="marketing-trust-badge">
            <Typography className="marketing-trust-badge-text">
              Price Plan
            </Typography>
          </div>
          <div className="marketing-price-title">Choose the Plan</div>
          <div className="marketing-price-title">
            That Fits Your{" "}
            <span className="marketing-price-highlight">MBBS Journey</span>
          </div>
          <p className="marketing-price-subtitle">
            Whether you're starting 1st year or preparing for final exams,
          </p>
          <p className="marketing-price-subtitle">
            Medsy offers flexible plans - so you only pay for what you need.
          </p>
          {/* <div className="marketing-year-tabs-wrapper">
            <div
              className="marketing-year-tabs"
              role="tablist"
              aria-label="Select year"
            >
              {years.map((year) => {
                const isActive = selectedYear === year;
                return (
                  <button
                    key={year}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    tabIndex={0}
                    className={`marketing-year-button ${
                      isActive ? "marketing-price-selected-btn active" : ""
                    }`}
                    onClick={() => handleSelectYear(year)}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          </div> */}
        </div>

        <div className="marketing-pricing-grid" role="list">
          {displayedPlans.map((plan) => (
            <article
              key={plan.duration}
              className={`marketing-pricing-card ${
                plan.recommended ? "recommended" : ""
              }`}
              role="listitem"
              aria-label={`${plan.duration} plan`}
            >
              {plan.recommended && (
                <div className="marketing-pricing-badge">Recommended</div>
              )}

              <div className="marketing-pricing-duration">{plan.duration}</div>

              <div className="marketing-pricing-original">
                ₹{plan.originalPrice}
              </div>

              <div className="marketing-pricing-price">₹{plan.price}</div>

              <div className="marketing-pricing-perday">
                ({plan.perDay}/Day)
              </div>

              {plan.savings && (
                <div className="marketing-pricing-savings">
                  Save: ₹{plan.savings}
                </div>
              )}
            </article>
          ))}
        </div>

        <div className="marketing-pricing-disclaimer">
          * Taxes are calculated at the time of payment.
        </div>
      </div>
    </div>
  );
};

export default PriceCardComponent;

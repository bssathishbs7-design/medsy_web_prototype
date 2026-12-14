"use client";
import React, { useState } from "react";
import "../styles/scss/components/aiDriveComponent.scss";
import Image from "next/image";
import Button from "@mui/material/Button";
import RequestDemoPopup from "./requestDemoPopup";

/**
 * @param {Object} props
 * @param {boolean} [props.openDemoOnLoad] Opens the campus demo popup if directly access by the URL 
 */
const AiDriveComponent = ({ openDemoOnLoad = false }) => {
  const [isPopupOpen, setIsPopupOpen] = useState(openDemoOnLoad);

  const openDemoPopup = () => {
    const params = new URLSearchParams(window.location.search);
    params.set("tab", "1");
    params.set("request", "1");
    window.history.replaceState(null, "", `/?${params.toString()}`);
    setIsPopupOpen(true);
  };

  const closeDemoPopup = () => {
    const params = new URLSearchParams(window.location.search);
    params.delete("request");
    window.history.replaceState(null, "", `/?${params.toString()}`);
    setIsPopupOpen(false);
  };

  return (
    <div className="landing-institution-page">
      <div className="landing-page-ai-drive-section">
        <div className="ai-drive-header-text">
          <span className="dark-ai-drive-text">
            AI-Driven
            <Image
              id="desktop-view-element"
              className="ai-drive-underline-image"
              alt="alt"
              src={"/assests/svg/underlineImg.svg"}
              width={300}
              height={7}
            />
            <Image
              id="mobile-view-element"
              className="ai-drive-underline-image"
              alt="alt"
              src={"/assests/svg/underlineImg.svg"}
              width={340}
              height={7}
              objectFit="cover"
            />
          </span>{" "}
          Learning, Institution-Wide.
        </div>
        <div id="desktop-view-element">
          <div className="ai-drive-content">
            Automate content creation and personalize learning pathways -capture
            student mastery metrics to meet NAAC & NIRF accreditation standards
            while AI drives excellence.
          </div>
          <div className="request-camp-btn-container">
            <Button
              className="request-camp-btn"
              onClick={openDemoPopup}>
              Request Campus Demo
            </Button>
          </div>
        </div>
        <div className="mobile-view-ai-drive-section" id="mobile-view-element">
          <div className="ai-drive-content">
            Automate content creation and personalize learning pathways -capture
            student mastery metrics to meet NAAC & NIRF accreditation standards
            while AI drives excellence.
          </div>
          <div className="request-camp-btn-container">
            <Button
              className="request-camp-btn"
              onClick={openDemoPopup}>
              Request Campus Demo
            </Button>
          </div>
        </div>
      </div>
      {isPopupOpen && (
        <RequestDemoPopup
          open={isPopupOpen}
          onClose={closeDemoPopup}
        />
      )}
    </div>
  );
};

export default AiDriveComponent;

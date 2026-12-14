"use client";

import Link from "next/link";
import Button from "@mui/material/Button";
import "../../styles/scss/components/mobileCtaSection.scss";

const MobileCTASection = () => {
  return (
    <div className="marketing-mobile-cta-container">
      <div className="mobile-cta-text">
        <div className="cta-top-text">No Card Required</div>
        <div className="cta-bottom-text">Start in 30 seconds</div>
      </div>

      <Link href="/signUp">
        <Button className="mobile-cta-button">Start 7 Day Free Trial</Button>
      </Link>
    </div>
  );
};

export default MobileCTASection;

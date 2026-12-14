"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import "../../styles/scss/components/mobileDemoSection.scss";
import MobileCTASection from "./mobileCTASection";
import AutoCarousel from "../../components/commonAutoScroll";

const colleges = [
  {
    name: "Sree Balaji Medical College and Hospital",
    logo: "/assests/svg/marketingBalajiCollageImg.svg",
  },
  {
    name: "Bhaarath Medical College and Hospital",
    logo: "/assests/svg/marketingBaaraathCollageImg.svg",
  },
  {
    name: "Sri Lakshmi Narayana Institute of Medical Sciences",
    logo: "/assests/svg/marketingLakshmiCollageImg.svg",
  },
  {
    name: "JR Medical College & Hospital",
    logo: "/assests/svg/marketingJrCollageImg.svg",
  },
  {
    name: "Sri Manakula Vinayagar Medical College",
    logo: "/assests/svg/marketingManakulaCollageImg.svg",
  },
  {
    name: "Takshashila Medical",
    logo: "/assests/svg/marketingTakshashilaCollageImg.svg",
  },
  {
    name: "Anna Gowri Medical College and Hospital",
    logo: "/assests/svg/marketingAnnaGowriCollageImg.svg",
  },
  {
    name: "Balaji Dental College",
    logo: "/assests/svg/marketingDentalCollageImg.svg",
  },
];

const MobileDemoSection = () => {
  const [openVideo, setOpenVideo] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  return (
    <div className="marketing-mobile-demo-container">
      {/* Discover Badge */}
      <div className="marketing-discover-badge">
        <div className="discover-badge">
          <img src={"/assests/svg/marketingDiscover.svg"}></img> Discover
        </div>
      </div>

      {/* Heading */}
      <div className="demo-heading">
        How Medsy Can Transform Your <br />
        <span>Learning Today !</span>
        <img src={"/assests/svg/marketingLearningLiner.svg"}></img>
      </div>

      {/* Video Card */}
      <div className="demo-video-card" onClick={() => setOpenVideo(true)}>
        <iframe
          width="100%"
          height="200"
          src="https://www.youtube.com/embed/LOM844x8fX4"
          title="Medsy Demo"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>

      {/* College Section */}
      <div className="demo-heading-two">
        Officially adopted by <br />
        <span>Leading Medical Colleges</span>
        <img src={"/assests/svg/marketingdemoLiner.svg"} />
      </div>

      <div className="college-scroll">
        <AutoCarousel
          items={colleges.map((college, index) => (
            <div key={index} className="college-card">
              <img src={college.logo} alt={college.name} />
              <div className="college-name">{college.name}</div>
            </div>
          ))}
          slidesToShow={2}
          infinite={true}
          autoplay={true}
        />
      </div>

      <MobileCTASection />
    </div>
  );
};

export default MobileDemoSection;

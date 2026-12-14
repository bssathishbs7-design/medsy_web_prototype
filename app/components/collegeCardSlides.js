"use client";

import React, { useEffect, useRef, useState } from "react";
import "../styles/scss/components/collegeCardSlides.scss";
import Image from "next/image";
import { usePathname } from "next/navigation";

const CollegeCardSlides = () => {
  const partners = [
    {
      name: "Sree Balaji Medical College and Hospital",
      image: "/assests/svg/universityOneLogo.svg",
    },
    {
      name: "Bharath Medical College and Hospital",
      image: "/assests/svg/universityTwoLogo.svg",
    },
    {
      name: "Sri Lakshmi Narayana Institute of Medical Sciences",
      image: "/assests/svg/universityThreeLogo.svg",
    },
    {
      name: "JR Medical College & Hospital",
      image: "/assests/svg/jrCollegeLogo.svg",
    },
    {
      name: "Sri Manakula Vinayagar Medical College",
      image: "/assests/svg/manukulaVinayakarCollegeLogo.svg",
    },
    {
      name: "Takshashila Medical College",
      image: "/assests/svg/takshashilaCollege.svg",
    },
    {
      name: "Anna Gowri Medical College and Hospital",
      image: "/assests/svg/gowriCollegeLogo.svg",
    },
    {
      name: "Sree Balaji Dental College & Hospital",
      image: "/assests/svg/balajiCollegeLogo.svg",
    },
  ];

  const pathname = usePathname();
  const doubled = [...partners, ...partners];
  const sliderRef = useRef(null);
  const cardRef = useRef(null);
  const indexRef = useRef(0);
  const stepRef = useRef(3);
  const [isMobile, setIsMobile] = useState(false);

  const isMarketingPage = pathname?.includes("/MBBSStudents");

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      stepRef.current = mobile ? 1 : 3;
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    let interval = null;
    const partnersCount = partners.length;

    const getStep = () => stepRef.current;

    const move = () => {
      const step = getStep();
      const nextIndex = indexRef.current + step;
      const slider = sliderRef.current;
      const card = cardRef.current || slider?.querySelector(".partner-card");
      if (!slider || !card) return;

      const gap = getComputedStyle(slider).gap
        ? parseFloat(getComputedStyle(slider).gap)
        : 20;
      const cardWidth = card.getBoundingClientRect().width;
      const stepPx = (cardWidth + gap) * step;

      slider.style.transition = "transform 0.6s ease";
      slider.style.transform = `translateX(-${
        nextIndex * (cardWidth + gap)
      }px)`;
      indexRef.current = nextIndex;

      if (indexRef.current >= partnersCount) {
        const onTransitionEnd = () => {
          slider.style.transition = "none";
          slider.style.transform = `translateX(0px)`;
          indexRef.current = 0;
          slider.getBoundingClientRect();
          slider.removeEventListener("transitionend", onTransitionEnd);
        };
        slider.addEventListener("transitionend", onTransitionEnd);
      }
    };

    interval = setInterval(move, 3000);

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isMobile, partners.length]);

  // ensure initial transform is 0 and transition none
  useEffect(() => {
    const slider = sliderRef.current;
    if (slider) {
      slider.style.transition = "none";
      slider.style.transform = "translateX(0px)";
    }
  }, []);

  return (
    <div className="mou-header">
      {isMarketingPage ? (
        <div className="marketing-colleges-header">
          <div className="marketing-section-official-title">
            Officially Adopted by
          </div>
          <h2 className="marketing-colleges-title">
            <span className="title-text">Leading Medical Colleges</span>
            <div className="title-underline">
              <Image
                src={"/assests/svg/leadingLine.svg"}
                alt="underline"
                fill
                priority
              />
            </div>
          </h2>
        </div>
      ) : (
        <h3>
          <span className="mou-title">
            <Image
              id="desktop-view-element"
              className="mou-underline-image"
              alt="alt"
              src={"/assests/svg/underlineImg.svg"}
              width={320}
              height={7}
            />
            <Image
              id="mobile-view-element"
              className="mou-underline-image"
              alt="alt"
              src={"/assests/svg/underlineImg.svg"}
              width={250}
              height={7}
            />
            MoU
          </span>{" "}
          Signed With
        </h3>
      )}

      <div className="mou-scroll">
        <div className="mou-partners" ref={sliderRef}>
          {doubled.map((p, i) => (
            <div
              key={i}
              className="partner-card"
              ref={i === 0 ? cardRef : null}
            >
              <Image alt="alt" src={p.image} width={73} height={73} />
              <p>{p.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CollegeCardSlides;

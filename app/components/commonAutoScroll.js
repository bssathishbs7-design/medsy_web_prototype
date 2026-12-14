"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const SlickSlider = dynamic(
  () => import("react-slick").then((mod) => mod.default),
  { ssr: false },
);

const AutoCarousel = ({
  items = [],
  slidesToShow = 1,
  infinite = true,
  autoplay = true,
  speed = 4000,
  autoplaySpeed = 1,
  cssEase = "linear",
  reverse = false,
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const settings = {
    dots: false,
    arrows: false,
    infinite: infinite,
    speed: speed,
    autoplay: autoplay,
    autoplaySpeed: autoplaySpeed,
    cssEase: cssEase,
    slidesToShow: slidesToShow,
    slidesToScroll: 1,
    pauseOnHover: false,
    swipe: false,
    rtl: reverse,
  };

  return (
    <div className="common-carousel">
      <SlickSlider {...settings}>
        {items.map((item, index) => (
          <div key={index}>{item}</div>
        ))}
      </SlickSlider>
    </div>
  );
};

export default AutoCarousel;

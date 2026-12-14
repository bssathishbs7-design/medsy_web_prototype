"use client";

import { useState } from "react";
import Image from "next/image";
import "../../styles/scss/components/mobileTestimonialsSection.scss";
import MobileCTASection from "./mobileCTASection";
import FormatQuoteOutlinedIcon from "@mui/icons-material/FormatQuoteOutlined";
import Avatar from "@mui/material/Avatar";

const testimonialsData = [
  {
    name: "Priya",
    year: "3rd Year MBBS",
    college: "Balaji Medical College",
    rating: 5,
    text: "Medsy completely changed my study approach. I went from struggling with Pathology to scoring 85% in my recent exam. The adaptive learning really works!",
    avatar: "/assests/svg/priyaImage.svg",
  },
  {
    name: "Elangovan",
    year: "3rd Year MBBS",
    college: "Kilpauk Medical College",
    rating: 4,
    text: "The performance analytics show me exactly where I stand. I can see my weak areas and track improvement over time. It's like having a personal coach.",
    avatar: "/assests/svg/emptyProfileImage.svg",
  },
  {
    name: "Senthil",
    year: "1st Year MBBS",
    college: "(SRIHER)",
    rating: 4,
    text: "Clinical case integration helped me connect theory to practice from day one. I feel more prepared for my clinical years already.",
    avatar: "/assests/svg/emptyProfileImage.svg",
  },
  {
    name: "Arulmozhi",
    year: "2nd Year MBBS",
    college: "ACS Medical College",
    rating: 5,
    text: "The smart notes feature is incredible. All subjects in one place, beautifully organized. I save 4 hours daily that I used to waste searching for resources",
    avatar: "/assests/svg/ArulmozhiImage.svg",
  },
  {
    name: "Vikram Singh",
    year: "3rd Year MBBS",
    college: "Chettinad College",
    rating: 4,
    text: "Starting PG prep from 1st year through Medsy was the best decision. I'm already comfortable with NEET PG patterns and my confidence is sky-high",
    avatar: "/assests/svg/vikramImage.svg",
  },
];

const MobileTestimonialsSection = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = () => {
    setCurrentIndex((prev) =>
      prev === testimonialsData.length - 1 ? 0 : prev + 1,
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? testimonialsData.length - 1 : prev - 1,
    );
  };

  const testimonial = testimonialsData[currentIndex];

  return (
    <div className="marketing-mobile-testimonials-container">
      <div className="testimonial-badge">
        <div className="testimonial-badge-text">
          <img src={"/assests/svg/marketingTestimonialBadge.svg"}></img>{" "}
          <span>Testimonial</span>
        </div>
      </div>

      <div className="testimonial-card-wrapper">
        <div className="testimonial-heading">
          Trusted by Thousands of
          <br />
          <span>MBBS Students Across India</span>
        </div>

        <div className="testimonial-subheading">
          From government to private colleges - Medsy is the go-to AI Learning
          Partner for students who want to study smarter.
        </div>
      </div>

      {/* Card */}
      <div className="testimonial-card">
        {/* Stars */}
        <div className="stars">
          {Array.from({ length: 5 }).map((_, index) => (
            <img
              src={
                index < testimonial.rating
                  ? "/assests/svg/marketingRatingIcon.svg"
                  : "/assests/svg/marketingRatingDisableIcon.svg"
              }
            ></img>
          ))}
        </div>

        {/* Quote */}
        <div className="quote-icon">
          <img src={"/assests/svg/marketingQuotes.svg"}></img>
          <img src={"/assests/svg/marketingQuotes.svg"}></img>
        </div>

        {/* Text */}
        <div className="testimonial-text">{testimonial.text}</div>

        {/* Profile */}
        <div className="testimonial-profile">
          <Avatar
            className="avatar"
            src={testimonial.avatar}
            alt={testimonial.name}
          />
          <div>
            <div className="student-name">{testimonial.name}</div>
            <div className="student-year">{testimonial.year}</div>
            <div className="student-college">{testimonial.college}</div>
          </div>
        </div>

        {/* Arrows */}
        <button className="left-arrow" onClick={prevSlide}>
          <img src={"/assests/svg/marketingLeftArrowIcon.svg"}></img>
        </button>

        <button className="right-arrow" onClick={nextSlide}>
          <img src={"/assests/svg/marketingRightArrowIcon.svg"}></img>
        </button>
      </div>

      <MobileCTASection />
    </div>
  );
};

export default MobileTestimonialsSection;

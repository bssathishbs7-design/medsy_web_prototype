"use client";

import { useState } from "react";
import { Typography } from "@mui/material";
import "../../styles/scss/components/mobileFaqSection.scss";
import MobileCTASection from "./mobileCTASection";
import CommonFooter from "../../common/commonFooter";

const faqData = [
  {
    question:
      "Is Medsy really free for 7 days? Do I need to enter my credit card?",
    answer:
      "Yes, the 7-day trial is completely free - no credit card required. You can explore everything and cancel anytime with zero charges.",
  },
  {
    question:
      "Will I lose the NMC Aligned - Learning Modules if I cancel after the trial?",
    answer:
      "No! If you unlock them during your trial, they’re yours for life - even if you cancel. No hidden tricks.",
  },
  {
    question:
      "How is Medsy different from YouTube, Telegram groups, or free PDFs?",
    answer:
      "Unlike passive videos or random notes, Medsy is interactive, personalised, and adaptive - it learns you, guides your progress, and builds clinical thinking from Day 1.",
  },
  {
    question: "Can I use Medsy on my phone? I don't have a laptop.",
    answer:
      "Yes! Medsy is built for smartphones - study anytime, anywhere. Just like WhatsApp or Instagram.",
  },
  {
    question: "Will Medsy help me in university exams as well as NEET PG?",
    answer:
      "Absolutely. It aligns with the NMC curriculum for university exams and integrates NEET PG-style MCQs, patterns, and high-yield topics - so you prepare for both at once.",
  },
  {
    question:
      "Is the AI tutor accurate? What if it gives me wrong medical information?",
    answer:
      "Medsy’s AI is trained on trusted sources, NMC guidelines, and reviewed by doctors. It’s not here to replace your textbooks - but to help you understand faster, remember longer, and use what you learn - so you rely on them less",
  },
  {
    question: "How much time do I need to spend on Medsy daily?",
    answer:
      "Just 30 - 60 minutes a day. Medsy saves you 3 - 4 hours daily by replacing guesswork with smart, adaptive plans.",
  },
  {
    question: "Is the content updated if NMC changes the syllabus?",
    answer:
      "Yes! Medsy updates automatically with any CBME or NMC changes - so you never miss a new topic or competency.",
  },
  {
    question: "Can I share my account with my friends to save money?",
    answer:
      "Not really. Medsy is designed to adapt to your learning style, strengths, and pace - so sharing your account means you both miss out on the personalisation that makes it work so well. We want every student to get the full benefit - just like you are.",
  },
  {
    question:
      "What happens after the 7-day trial? Can I get a refund if I’m not satisfied?",
    answer:
      "After 7 days, you can choose a plan or cancel. No automatic charges. And if you’re not happy, cancel anytime - no questions asked.",
  },
];

const MobileFAQSection = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="marketing-mobile-faq-container">
      <div className="faq-subtitle">Got Questions?</div>

      <div className="faq-title">
        <span>We’ve Got Answers.</span>
        <img src="/assests/svg/marketingFaqHeadingUnderLine.svg"></img>
      </div>

      <div className="faq-description">
        Everything MBBS Students Ask Before Starting Medsy
      </div>

      <div className="faq-list">
        {faqData.map((item, index) => (
          <div key={index} className="faq-item">
            <div className="faq-question" onClick={() => toggleFaq(index)}>
              <span>{item.question}</span>
              <span className="faq-icon">
                {openIndex === index ? "−" : "+"}
              </span>
            </div>

            {openIndex === index && (
              <div className="faq-answer">{item.answer}</div>
            )}
          </div>
        ))}
      </div>
      <div style={{ marginBottom: "10px", padding: "0px 25px" }}>
        <MobileCTASection />
      </div>
      <CommonFooter access={true} />
    </div>
  );
};

export default MobileFAQSection;

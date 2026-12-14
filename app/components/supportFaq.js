"use client"
import React, { useEffect, useRef, useState } from "react";
import "../styles/scss/components/supportFaq.scss"
import Image from "next/image";
const faqs = [
    {
        question: "Lorem ipsum dolor sit amet consectetur. Netus dolor neque eu magna dignissim. Sit condimentum etiam.",
        answer: "Lorem ipsum dolor sit amet consectetur. Pellentesque eu mollis in tristique sodales mauris vestibulum nisl odio."
    },
    {
        question: "Lorem ipsum dolor sit amet consectetur. Netus dolor neque eu magna dignissim. Sit condimentum etiam.",
        answer: "Lorem ipsum dolor sit amet consectetur. Pellentesque eu mollis in tristique sodales mauris vestibulum nisl odio."
    },
    {
        question: "Lorem ipsum dolor sit amet consectetur. Netus dolor neque eu magna dignissim. Sit condimentum etiam.",
        answer: "Lorem ipsum dolor sit amet consectetur. Pellentesque eu mollis in tristique sodales mauris vestibulum nisl odio."
    }
];
const SupportFAQ = () => {
    const [activeIndex, setActiveIndex] = useState(null);
    const toggleFaq = (index) => {
        setActiveIndex(activeIndex === index ? null : index);
    };
    return (
        <div className="support-page-faq-main-wrapper d-flex-col gap-16">
            <p className="faq-para">FAQ</p>
            <div className="faq-question-main-wrapper d-flex-col gap-8">
                {faqs.map((faq, index) => {
                    const contentRef = useRef(null);
                    useEffect(() => {
                        if (contentRef.current) {
                            contentRef.current.style.maxHeight = activeIndex === index ? `${contentRef.current.scrollHeight}px` : "0px";
                        }
                    }, [activeIndex]);
                    return (
                        <div key={index} className={`faq-question-wrapper ${activeIndex === index ? "active" : ""}`} onClick={() => toggleFaq(index)}>
                            <div className="faq-question-btn d-flex d-flex-al">
                                <span className="faq-question">{faq?.question}</span>
                                <Image alt="arrow" src="/assests/svg/supportFaqarrowDown.svg" height={16} width={17} />
                            </div>
                            <p ref={contentRef} className="faq-answer">{faq?.answer}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    )
}
export default SupportFAQ;
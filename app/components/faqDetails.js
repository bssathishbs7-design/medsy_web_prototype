"use client";
import { useEffect } from "react";
import Image from "next/image";
import "../styles/scss/app.scss";

export default function FaqDetails({ faqleftData, faqRightData }) {
  useEffect(() => {
    const setupAccordion = () => {
      const allItems = document.querySelectorAll(".accordion-content");

      allItems.forEach((item) => {
        const header = item.querySelector("header");
        const description = item.querySelector(".description");
        const icon = item.querySelector(".toggle-icon");

        if (!header || !description) return;

        header.addEventListener("click", () => {
          const isMobile = window.innerWidth <= 768;
          const isOpen = item.classList.contains("open");

          if (isMobile) {
            document
              .querySelectorAll(".accordion-content")
              .forEach((content) => {
                const desc = content.querySelector(".description");
                const iconEl = content.querySelector(".toggle-icon");
                content.classList.remove("open");
                if (desc) desc.style.height = "0";
                if (iconEl) iconEl.src = "/assests/svg/faqAddIcon.svg";
              });
          } else {
            const currentColumnClass = item.classList.contains(
              "accordion-first"
            )
              ? ".accordion-first"
              : ".accordion-second";

            document.querySelectorAll(currentColumnClass).forEach((content) => {
              const desc = content.querySelector(".description");
              const iconEl = content.querySelector(".toggle-icon");
              content.classList.remove("open");
              if (desc) desc.style.height = "0";
              if (iconEl) iconEl.src = "/assests/svg/faqAddIcon.svg";
            });
          }

          if (!isOpen) {
            item.classList.add("open");
            description.style.height = `${description.scrollHeight + 15}px`;
            if (icon) icon.src = "/assests/svg/faqRemoveIcon.svg";
          }
        });
      });
    };

    setupAccordion();
  }, []);

  return (
    <div className="faq-cards-wrapper">
      <div className="accordion-column">
        {faqleftData.map((data, i) => (
          <div key={i} className="accordion-content accordion-first">
            <header>
              <span className="title">{data.faqQuestion}</span>
              <Image
                className="toggle-icon"
                alt="Toggle Icon"
                src="/assests/svg/faqAddIcon.svg"
                width={17}
                height={17}
              />
            </header>
            <p
              className="description"
              dangerouslySetInnerHTML={{
                __html: data.faqAnswer,
              }}></p>
          </div>
        ))}
      </div>

      <div className="accordion-column">
        {faqRightData.map((data, i) => (
          <div key={i} className="accordion-content accordion-second">
            <header>
              <span className="title">{data.faqQuestion}</span>
              <Image
                className="toggle-icon"
                alt="Toggle Icon"
                src="/assests/svg/faqAddIcon.svg"
                width={17}
                height={17}
              />
            </header>
            <p
              className="description"
              dangerouslySetInnerHTML={{
                __html: data.faqAnswer,
              }}>
              {/* {data.faqAnswer} */}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

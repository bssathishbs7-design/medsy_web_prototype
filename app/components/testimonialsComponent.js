"use client";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import StarIcon from "@mui/icons-material/Star";

const TestimonialsComponent = ({ testimonials }) => {
  const testimonalLen = testimonials.length || 1;
  const listRef = useRef(null);
  const [index, setIndex] = useState(0);

  const isScrollingRef = useRef(false);
  const restoreSnapTimeout = useRef(null);
  const resizeTimeout = useRef(null);

  const prev = () =>
    setIndex((i) => {
      if (isScrollingRef.current) return i;
      return (i - 1 + testimonalLen) % testimonalLen;
    });

  const next = () =>
    setIndex((i) => {
      if (isScrollingRef.current) return i;
      return (i + 1) % testimonalLen;
    });

  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    const cards = container.querySelectorAll(".marketing-testimonial-card");
    if (!cards || cards.length === 0) return;

    const safeIndex = Math.max(0, Math.min(index, cards.length - 1));
    const target = cards[safeIndex];
    if (!target) return;

    const prevSnap = container.style.scrollSnapType;
    container.style.scrollSnapType = "none";
    isScrollingRef.current = true;

    const scrollLeft =
      target.offsetLeft - (container.offsetWidth - target.offsetWidth) / 2;

    container.scrollTo({
      left: scrollLeft,
      behavior: "smooth",
    });

    if (restoreSnapTimeout.current) clearTimeout(restoreSnapTimeout.current);
    restoreSnapTimeout.current = setTimeout(() => {
      container.style.scrollSnapType = prevSnap || "";
      isScrollingRef.current = false;
    }, 520);

    return () => {
      if (restoreSnapTimeout.current) {
        clearTimeout(restoreSnapTimeout.current);
        restoreSnapTimeout.current = null;
      }
      container.style.scrollSnapType = prevSnap || "";
      isScrollingRef.current = false;
    };
  }, [index, testimonalLen]);

  useEffect(() => {
    const onResize = () => {
      if (resizeTimeout.current) clearTimeout(resizeTimeout.current);
      resizeTimeout.current = setTimeout(() => {
        setIndex((i) => i);
      }, 120);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (resizeTimeout.current) clearTimeout(resizeTimeout.current);
    };
  }, []);

  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    const onKey = (e) => {
      if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    container.addEventListener("keydown", onKey);
    return () => container.removeEventListener("keydown", onKey);
  }, [listRef.current, testimonalLen]);

  const [visibleCount, setVisibleCount] = useState(
    typeof window !== "undefined" && window.innerWidth <= 720 ? 1 : 3
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 720px)");
    const update = () => setVisibleCount(mq.matches ? 1 : 3);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  return (
    <div className="marketing-testimonials-wrapper">
      <div className="marketing-testimonials-carousel">
        <button
          aria-label="previous"
          className="marketing-carousel-nav marketing-carousel-prev"
          onClick={prev}
        >
          <ChevronLeftIcon />
        </button>

        <div className="marketing-testimonials-carousel-container">
          <div
            className="marketing-testimonials-list"
            ref={listRef}
            tabIndex={0}
            role="list"
            aria-label="Testimonials"
          >
            {testimonials.map((t, i) => {
              const pos = (i - index + testimonalLen) % testimonalLen;
              let extraClass = "";
              if (pos === 0) extraClass = "center";
              else if (pos === 1) extraClass = "right";
              else if (pos === testimonalLen - 1) extraClass = "left";
              else extraClass = "off";

              return (
                <article
                  key={i}
                  className={`marketing-testimonial-card ${extraClass}`}
                  role="listitem"
                >
                  <div className="marketing-testimonial-rating" aria-hidden>
                    {[...Array(5)].map((_, s) => {
                      const filled = s < t.rating;
                      return (
                        <StarIcon
                          key={s}
                          className={
                            "marketing-star-icon " +
                            (filled ? "filled" : "empty")
                          }
                        />
                      );
                    })}
                  </div>

                  <div className="marketing-testimonial-quote">
                    <Image
                      src={"/assests/svg/colenVector.svg"}
                      alt="colen"
                      width={9}
                      height={18}
                    />
                    <Image
                      src={"/assests/svg/colenVector.svg"}
                      alt="colen"
                      width={9}
                      height={18}
                    />
                  </div>

                  <p className="marketing-testimonial-text">{t.text}</p>

                  <div className="marketing-testimonial-author">
                    <div className="marketing-testimonial-avatar-wrap">
                      <Image
                        src={t.avatar}
                        alt={t.name}
                        width={48}
                        height={48}
                        className="marketing-testimonial-avatar"
                      />
                    </div>
                    <div>
                      <div className="marketing-testimonial-name">{t.name}</div>
                      <div className="marketing-testimonial-details">
                        {t.year}
                      </div>
                      <div className="marketing-testimonial-details">
                        {t.college}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <button
          aria-label="next"
          className="marketing-carousel-nav marketing-carousel-next"
          onClick={next}
        >
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  );
};

export default TestimonialsComponent;

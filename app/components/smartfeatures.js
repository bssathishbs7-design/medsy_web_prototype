"use client";
import Image from "next/image";
import React, { useEffect, useMemo, useRef, useState } from "react";

function chunkArray(arr, size) {
  const res = [];
  for (let i = 0; i < arr.length; i += size) res.push(arr.slice(i, i + size));
  return res;
}

const Smartfeatures = ({ features = [] }) => {
  const rafRef = useRef(null);
  const [activePage, setActivePage] = useState(0);
  const containerRef = useRef(null);
  const pageWidthRef = useRef(0);
  const resizeObserverRef = useRef(null);

  const minPages = 3;
  const pages = useMemo(() => {
    const p = chunkArray(features, 9);
    while (p.length < minPages) p.push([]);
    return p;
  }, [features]);

  // Measure page width to help with scroll fallback (kept as a backup)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const pageEl = container.querySelector(".marketing-features-page");
      const w = (pageEl && pageEl.clientWidth) || container.clientWidth || 0;
      pageWidthRef.current = Math.round(w);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    const firstPage = container.querySelector(".marketing-features-page");
    if (firstPage) ro.observe(firstPage);

    window.addEventListener("resize", measure);
    resizeObserverRef.current = ro;

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      resizeObserverRef.current = null;
    };
  }, [pages.length]);

  // Keep activePage in-range if pages change
  useEffect(() => {
    if (activePage > pages.length - 1) {
      setActivePage(Math.max(0, pages.length - 1));
    }
  }, [pages.length, activePage]);

  // Sync activePage while user scrolls (so swiping updates the dot)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onScroll = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const pw = pageWidthRef.current || container.clientWidth || 1;
        const scrollLeft = container.scrollLeft;
        const newPage = Math.round(scrollLeft / pw);
        if (newPage !== activePage) setActivePage(newPage);
      });
    };

    container.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [activePage]);

  // Robust goToPage: sets activePage AND immediately scrolls the page element into view
  const goToPage = (i) => {
    const clamped = Math.max(0, Math.min(i, pages.length - 1));
    setActivePage(clamped);

    const container = containerRef.current;
    if (!container) return;

    // Prefer direct page element scrolling (most robust)
    const pageEls = container.querySelectorAll(".marketing-features-page");
    const targetPageEl = pageEls && pageEls[clamped];
    if (targetPageEl && typeof targetPageEl.scrollIntoView === "function") {
      // Temporarily disable scroll-snap to avoid fighting native snap
      const prevSnap = container.style.scrollSnapType;
      container.style.scrollSnapType = "none";

      // scroll the page element into center
      targetPageEl.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });

      // restore scroll-snap after the scroll animation (tweak delay if needed)
      setTimeout(() => {
        container.style.scrollSnapType = prevSnap || "";
      }, 420);
      return;
    }

    // Fallback: use measured page width (if available) or container width
    const pw =
      pageWidthRef.current ||
      container.clientWidth ||
      container.offsetWidth ||
      0;
    container.scrollTo({ left: clamped * pw, behavior: "smooth" });
  };

  // Keyboard support that uses goToPage (keeps consistent behavior)
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowRight") goToPage(activePage + 1);
      if (e.key === "ArrowLeft") goToPage(activePage - 1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // intentionally depend on activePage so keys navigate from current page
  }, [activePage, pages.length]);

  return (
    <div className="marketing-section-wrapper">
      <div className="marketing-features-section-header">
        <div className="marketing-section-div">
          <h2 className="marketing-section-title">Smart</h2>
          <div>
            <h2 className="marketing-highlight">Features</h2>
            <Image
              id="desktop-view-element"
              className="medico-text-underline-image"
              alt="alt"
              src={"/assests/svg/underlineImg.svg"}
              width={210}
              height={7}
            />
            <Image
              id="mobile-view-element"
              className="medico-text-underline-image"
              alt="alt"
              src={"/assests/svg/mobileViewUnderlineImg.svg"}
              width={169}
              height={7}
            />
          </div>
        </div>
      </div>

      <div className="marketing-features-wrapper">
        {/* Desktop grid (unchanged) */}
        <div
          className="marketing-features-grid desktop-only"
          aria-hidden={false}
        >
          {features.map((feature) => (
            <div
              className="marketing-feature-card"
              key={feature.title}
              style={{ border: `1px solid ${feature.border}` }}
            >
              <div
                className="marketing-feature-icon"
                style={{ background: feature.iconBackground }}
              >
                <Image
                  src={feature.icon}
                  alt={feature.title}
                  width={30}
                  height={30}
                />
              </div>
              <div className="marketing-feature-title-div">
                <div
                  className="marketing-feature-title"
                  dangerouslySetInnerHTML={{
                    __html: feature.title.replace(/\n/g, "<br/>"),
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Mobile paged scroller */}
        <div
          className="marketing-features-pages mobile-only"
          ref={containerRef}
          role="group"
          aria-label="Feature pages"
          style={{
            overflowX: "auto",
            scrollSnapType: "x mandatory",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {pages.map((pageItems, pageIndex) => (
            <div
              className="marketing-features-page"
              key={pageIndex}
              role="list"
              style={{ scrollSnapAlign: "center", boxSizing: "border-box" }}
            >
              <div className="marketing-features-page-grid">
                {pageItems.map((feature, idx) => (
                  <div
                    className="marketing-feature-card"
                    key={feature?.title ?? `empty-${idx}`}
                    style={{
                      border: `1px solid ${feature?.border || "transparent"}`,
                    }}
                    role="listitem"
                  >
                    {feature ? (
                      <>
                        <div
                          className="marketing-feature-icon"
                          style={{ background: feature.iconBackground }}
                        >
                          <Image
                            src={feature.icon}
                            alt={feature.title}
                            width={30}
                            height={30}
                          />
                        </div>
                        <div className="marketing-feature-title-div">
                          <div
                            className="marketing-feature-title"
                            dangerouslySetInnerHTML={{
                              __html: feature.title.replace(/\n/g, "<br/>"),
                            }}
                          />
                        </div>
                      </>
                    ) : (
                      <div
                        aria-hidden
                        className="marketing-feature-empty-slot"
                      />
                    )}
                  </div>
                ))}

                {/* fill empty slots so grid height remains stable when last page has <9 items */}
                {Array.from({ length: 9 - pageItems.length }).map((_, i) => (
                  <div
                    className="marketing-feature-card empty"
                    key={`empty-${i}`}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Dots */}
        {pages.length > 1 && (
          <div
            className="marketing-features-dots mobile-only"
            role="tablist"
            aria-label="Pages"
          >
            {pages.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`dot ${i === activePage ? "active" : ""}`}
                onClick={() => goToPage(i)}
                aria-label={`Go to page ${i + 1}`}
                aria-pressed={i === activePage}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Smartfeatures;

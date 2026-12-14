"use client";
import Image from "next/image";
import Link from "next/link";
import Button from "@mui/material/Button";
import { useEffect, useMemo, useRef, useState } from "react";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import StarIcon from "@mui/icons-material/Star";
import { Typography } from "@mui/material";
import FaqDetails from "./faqDetails";
import { LandingPageScrollToTop } from "../common/commonLandingPageHeader";
import CollegeCardSlides from "./collegeCardSlides";

const MarketingPageContent = ({
  features,
  items,
  comparisonData,
  corePillars,
  testimonials,
  concepts,
  connections,
  pricingData,
  featuresLeft,
  featuresRight,
  whyMedsyFeatures,
  qaLeftData,
  qaRightData,
}) => {
  const listRef = useRef(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [pillarIndex, setPillarIndex] = useState(0);
  const [index, setIndex] = useState(0);
  const len = testimonials.length;
  const containerRef = useRef(null);
  const refs = useRef({});
  const GAP = 24;
  const [lines, setLines] = useState([]);
  const [hovered, setHovered] = useState(null);
  const years = Object.keys(pricingData || {});
  const defaultYear = (() => {
    if (years.includes("Fourth Year")) return "Fourth Year";
    return years[0] ?? "";
  })();

  const [selectedYear, setSelectedYear] = useState(defaultYear);

  const displayedPlans = useMemo(() => {
    return Array.isArray(pricingData?.[selectedYear])
      ? pricingData[selectedYear]
      : [];
  }, [selectedYear, pricingData]);

  const handleSelectYear = (year) => {
    setSelectedYear(year);
  };

  const prev = () => setIndex((i) => (i - 1 + len) % len);
  const next = () => setIndex((i) => (i + 1) % len);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const cards = list.querySelectorAll(".marketing-pillar-card");
    const card = cards[pillarIndex];
    if (card)
      card.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
  }, [pillarIndex]);

  const scrollByCard = (dir = 1) => {
    const list = listRef.current;
    if (!list) return;
    const cards = list.querySelectorAll(".marketing-pillar-card");
    if (!cards.length) return;
    const cardWidth = cards[0].offsetWidth;
    const scrollAmount = (cardWidth + GAP) * dir;
    list.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  const prevPillar = () => {
    setPillarIndex((p) => Math.max(0, p - 1));
    scrollByCard(-1);
  };

  const nextPillar = () => {
    setPillarIndex((p) => Math.min(len - 1, p + 1));
    scrollByCard(1);
  };

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const cards = list.querySelectorAll(".marketing-pillar-card");
        if (!cards.length) return;
        const containerRect = list.getBoundingClientRect();
        const containerCenter = containerRect.left + containerRect.width / 2;
        let bestIdx = 0;
        let bestDist = Infinity;
        cards.forEach((c, i) => {
          const r = c.getBoundingClientRect();
          const center = r.left + r.width / 2;
          const dist = Math.abs(center - containerCenter);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        });
        setPillarIndex(bestIdx);
      });
    };
    list.addEventListener("scroll", onScroll, { passive: true });
    return () => list.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="marketing-page-main-container">
      <LandingPageScrollToTop />
      <section className="marketing-hero-section">
        <div className="marketing-hero-inner">
          <div className="marketing-hero-content">
            <div className="marketing-trust-badge">
              <Image
                src={"/assests/svg/checkCircle.svg"}
                alt="check"
                width={16}
                height={16}
                priority
              />
              <Typography className="marketing-trust-badge-text">
                Trusted by 10,000+ MBBS students
              </Typography>
            </div>
            <h1
              className="marketing-hero-title"
              style={{
                marginBottom: 0,
              }}
            >
              Clarity.
            </h1>
            <h1
              className="marketing-hero-title"
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "flex-end",
                marginBottom: 0,
              }}
            >
              Confidence.{" "}
              <span className="marketing-hero-title-span">MBBS,</span>
            </h1>
            <h1 className="marketing-hero-title">
              <span className="marketing-hero-title-span">Simplified</span>
            </h1>
            <p className="marketing-hero-subtitle">
              Meet Medsy - India's First NMC Aligned AI Tutor that adapts to you
              and guides you from 1st year to NEET PG
            </p>
            <div className="marketing-hero-highlight">
              No more scattered notes, last - minute mugging, or studying
              blindly. With Medsy, you get NMC aligned Learning modules,
              adaptive learning path and active recall system - trusted by
              10,000+ MBBS students to stay ahead.
            </div>
            <div className="marketing-hero-cta">
              <Link href="/signUp">
                <Button className="marketing-cta-button">
                  Start 7 Days Free Trial Today!
                </Button>
              </Link>
              <div className="marketing-hero-caption">
                Start in 30 seconds — No Card Required
              </div>
            </div>
          </div>
          <div className="marketing-hero-visual">
            <Image
              className="corner-img"
              src={"/assests/svg/leftCornerImage.svg"}
              alt="left"
              width={80}
              height={80}
              priority
            />
            <Image
              className="main-img"
              src={"/assests/svg/clarityImage.svg"}
              alt="Medical students collaborating using Medsy"
              width={520}
              height={480}
              priority
            />
          </div>
        </div>
      </section>
      <div className="marketing-content-wrapper">
        <section className="marketing-section marketing-colleges-section">
          <CollegeCardSlides />
        </section>

        <section className="marketing-section marketing-features-section">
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
          <div className="marketing-features-grid">
            {features.map((feature) => (
              <div
                className="marketing-feature-card"
                key={feature.title}
                style={{ border: `1px solid ${feature.border}` }}
              >
                <div
                  className="marketing-feature-icon"
                  style={{
                    background: feature.iconBackground,
                  }}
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
        </section>
        <section className="marketing-section our-concepts-section">
          <div className="our-concepts-div">
            <div className="grid">
              <div className="leftCol">
                <div className="cards">
                  {items.map((it, index) => (
                    <div
                      key={it.title}
                      className={`infoCard ${
                        index === 1 ? "alignRight" : "alignLeft"
                      }`}
                      style={{
                        borderColor: it.border,
                        background: "#fff",
                        boxShadow: it.boxShadow,
                      }}
                    >
                      <div
                        className="cardIconWrap"
                        style={{ background: it.bg }}
                      >
                        <Image
                          src={it.icon}
                          alt={it.title}
                          width={28}
                          height={28}
                          priority
                        />
                      </div>

                      <div className="cardText">
                        <div className="cardTitle">{it.title}</div>
                        <div className="cardDesc">{it.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rightCol">
                <div>
                  <Image
                    src={"/assests/svg/groupOfDoctors.svg"}
                    alt="doctors"
                    width={400}
                    height={400}
                    layout="responsive"
                    objectFit="contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="marketing-section marketing-graph-section">
          <div>
            <div className="marketing-graph-header">
              <div
                className="marketing-trust-badge"
                style={{ marginBottom: "4px" }}
              >
                <Typography className="marketing-trust-badge-text">
                  Let's Be Real
                </Typography>
              </div>
              <h2 className="marketing-section-title">
                <span className="marketing-highlight">MBBS</span> doesn't just
                test
              </h2>
              <h2 className="marketing-section-title">
                your <span className="marketing-highlight">knowledge</span>
              </h2>
              <p
                className="marketing-section-subtitle-black"
                style={{
                  marginTop: "25px",
                }}
              >
                It tests your mental strength, your sleep, your willpower, year
                after year. And the numbers don't lie. Burnout doesn't start in
                the final year, it builds - silently from 1st year onward.
              </p>{" "}
              {/* <p className="marketing-section-subtitle-black">
              Burnout doesn't start in the final year, it builds - silently from
              1st year onward.
            </p> */}
              <div className="marketing-graph-subtitle">
                Burnout Levels Across MBBS <span>(Research-Backed)</span>
              </div>
            </div>
            <div className="marketing-graph-chart-container">
              <div>
                <Image
                  src={"/assests/svg/burnoutGraph.svg"}
                  alt="Burnout Graph"
                  width={750}
                  height={400}
                  layout="responsive"
                  objectFit="contain"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="marketing-section marketing-quote-section">
          <div className="marketing-quote-card">
            {" "}
            <Image
              className="web-left-colen"
              src={"/assests/svg/leftColen.svg"}
              alt="colen"
              width={67}
              height={44}
            />
            <div className="margin-quota">
              <Image
                className="mobile-left-colen"
                src={"/assests/svg/leftColen.svg"}
                alt="colen"
                width={67}
                height={34}
                layout="responsive"
                objectFit="contain"
              />
              <div className="marketing-quote-content">
                <h3 className="marketing-quote-content-text">
                  By the time you're an intern...{" "}
                  <span>84% of the students are already burned out.</span> But
                  the 16% who thrive?
                </h3>
                <p>
                  Imagine if you had instant, personalised support and a
                  scientific study plan from your first day.
                </p>
                <p className="marketing-quote-cta">
                  That's Medsy — your 24/7 AI Medical Tutor.
                </p>
              </div>
              <div className="marketing-quote-visual">
                <Image
                  className="suprised-student"
                  src={"/assests/png/interStudent.png"}
                  alt="Medical student surprised by exam results"
                  width={324}
                  height={390}
                />
              </div>
            </div>
            <Image
              className="right-colen"
              src={"/assests/svg/rightColen.svg"}
              alt="colen"
              width={67}
              height={44}
            />
          </div>
        </section>
        <section className="marketing-section marketing-comparison-section">
          <div className="marketing-comparison-header">
            <div className="marketing-section-eyebrow">Studying Hard?</div>
            <h2 className="marketing-section-title">
              Maybe It's Time to Study Smart.
            </h2>
            <p className="marketing-section-subtitle">
              With the right support, you can learn faster, remember longer, and
              stress less.
            </p>
            <div className="marketing-comparison-grid">
              <div className="marketing-comparison-card">
                <div className="marketing-comparison-card-title marketing-list-item marketing-list-item--without">
                  <span className="card-symbol">✕</span> Without Medsy
                </div>

                <ul>
                  {comparisonData.without.map((item) => (
                    <li
                      key={item.title}
                      className="marketing-list-item marketing-list-item--without"
                    >
                      <div
                        className="marketing-list-content"
                        style={{ margin: "3px 0" }}
                      >
                        <div className="marketing-list-title without">
                          {item.title}
                        </div>
                        <div className="marketing-list-description">
                          {item.description}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="marketing-comparison-card">
                <div className="marketing-comparison-card-title marketing-list-item marketing-list-item--with">
                  <span className="card-symbol card-symbol--with">✓</span> With
                  Medsy
                </div>

                <ul>
                  {comparisonData.with.map((item, idx) => (
                    <li
                      key={item.title}
                      className="marketing-list-item marketing-list-item--with"
                    >
                      <div className="marketing-list-icon marketing-list-icon--with">
                        <Image
                          src={item.icon}
                          alt={item.title}
                          width={20}
                          height={20}
                        />
                      </div>
                      <div className="marketing-list-content">
                        <div className="marketing-list-title with">
                          {item.title}
                        </div>
                        <div className="marketing-list-description">
                          {item.description}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section
          className="marketing-section marketing-cta-section"
          style={{
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div className="marketing-cta-card">
            {" "}
            <div className="marketing-cta-gallery">
              <Image
                src={"/assests/svg/overwhelmedImage.svg"}
                alt="Medsy logo"
                width={400}
                height={400}
              />
            </div>
            <div className="marketing-cta-text">
              <h3>Ready to Stop Feeling Overwhelmed?</h3>
              <p>Discover How Medsy Can Transform Your Learning Today!</p>
              <Link href="/signUp">
                <Button className="marketing-cta-button large">
                  Start 7 Days Free Trial Today!
                </Button>
              </Link>
              <div className="marketing-start-text">
                Start in 30 Seconds — No Card Required
              </div>
            </div>
          </div>
        </section>

        <section className="marketing-section marketing-pillars-section">
          <div className="marketing-pillars-header">
            <div className="marketing-trust-badge">
              {" "}
              <Typography className="marketing-trust-badge-text">
                Features
              </Typography>
            </div>
            <h2 className="marketing-section-title">
              <span className="marketing-highlight"> One System</span>. One
              Solution.
            </h2>
            <h2 className="marketing-section-title">
              Everything You Need to{" "}
              <span className="marketing-highlight">Stay Ahead in MBBS</span>
            </h2>
            <div className="marketing-trust-badge badge-description">
              {" "}
              <Typography className="marketing-trust-badge-text ">
                Real features. Real results. Designed to help you learn faster,
                remember longer, and think like a doctor.
              </Typography>
            </div>
          </div>
          <div className="marketing-pillars-carousel">
            <button
              className="marketing-carousel-nav marketing-carousel-prev"
              onClick={prevPillar}
              aria-label="previous pillar"
            >
              <ChevronLeftIcon />
            </button>

            <div className="marketing-pillars-carousel-container" ref={listRef}>
              {corePillars.map((pillar, index) => {
                const isActive = index === pillarIndex;
                const isHovered = hoveredIndex === index;
                return (
                  <div
                    key={pillar.title}
                    className={`marketing-pillar-card ${
                      isActive ? "active" : ""
                    }`}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onClick={() => {
                      // center on click
                      const list = listRef.current;
                      const cards = list.querySelectorAll(
                        ".marketing-pillar-card",
                      );
                      const card = cards[index];
                      card?.scrollIntoView({
                        behavior: "smooth",
                        inline: "center",
                        block: "nearest",
                      });
                    }}
                    role="button"
                    tabIndex={0}
                    style={{
                      background: isHovered ? pillar.color : pillar.background,
                      border: `2px solid ${pillar.border}`,
                      display: "flex",
                    }}
                  >
                    <div
                      className="marketing-pillar-icon"
                      style={{
                        backgroundColor: isHovered ? "#fff" : pillar.color,
                        borderRadius: "50%",
                        height: "75px",
                      }}
                      aria-hidden="true"
                    >
                      <div
                        style={{
                          padding: "20px 20px 18px 20px",
                          borderRadius: "50px",
                        }}
                      >
                        <Image
                          src={isHovered ? pillar.hoverIcon : pillar.icon}
                          alt={pillar.title}
                          width={35}
                          height={35}
                        />
                      </div>
                    </div>

                    <div className="marketing-pillar-body">
                      <div
                        className="marketing-pillar-title"
                        style={{ color: isHovered ? "#fff" : pillar.color }}
                        dangerouslySetInnerHTML={{ __html: pillar.title }}
                      />
                      <div
                        className="marketing-pillar-description"
                        style={{ color: isHovered ? "#fff" : "#121212" }}
                        dangerouslySetInnerHTML={{ __html: pillar.description }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              className="marketing-carousel-nav marketing-carousel-next"
              onClick={nextPillar}
              aria-label="next pillar"
            >
              <ChevronRightIcon />
            </button>
          </div>
          <div className="marketing-pillars-dots" aria-hidden>
            {corePillars.map((_, i) => (
              <button
                key={i}
                className={`pillars-dot ${i === pillarIndex ? "active" : ""}`}
                onClick={() => centerIndex(i)}
                aria-label={`go to pillar ${i + 1}`}
              />
            ))}
          </div>
        </section>

        <section className="marketing-section marketing-trusted-section">
          <div className="marketing-trusted-content-wrapper">
            <div className="marketing-trusted-content">
              <h2 className="marketing-trusted-title">
                <div>
                  <span className="marketing-trusted-green-bg">Trusted</span>{" "}
                  <span className="marketing-trusted-black"> by</span>
                </div>
                <span className="marketing-trusted-black">Thousands of</span>{" "}
                <span className="marketing-trusted-green">MBBS Students</span>{" "}
                <span className="marketing-trusted-green">Across India</span>
              </h2>
              <p className="marketing-trusted-description">
                From government to private colleges - Medsy is the go-to AI
                tutor for students who want to study smarter, not harder.
              </p>
            </div>
          </div>
          <div className="marketing-trusted-map">
            <Image
              src={"/assests/gif/indiaMap.gif"}
              alt="India Map"
              width={550}
              height={370}
              layout="responsive"
              objectFit="contain"
            />
          </div>
        </section>

        <section className="marketing-testimonials-section">
          <div className="marketing-testimonials-carousel">
            <button
              aria-label="previous"
              className="marketing-carousel-nav marketing-carousel-prev"
              onClick={prev}
            >
              <ChevronLeftIcon />
            </button>

            <div className="marketing-testimonials-list">
              {testimonials.map((t, i) => {
                const pos = (i - index + len) % len;
                let extraClass = "";
                if (pos === 0) extraClass = "center";
                else if (pos === 1) extraClass = "right";
                else if (pos === len - 1) extraClass = "left";
                else extraClass = "off";

                return (
                  <article
                    key={i}
                    className={`marketing-testimonial-card ${extraClass}`}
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
                        <div className="marketing-testimonial-name">
                          {t.name}
                        </div>
                        <div className="marketing-testimonial-details">
                          {t.year}, {t.college}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <button
              aria-label="next"
              className="marketing-carousel-nav marketing-carousel-next"
              onClick={next}
            >
              <ChevronRightIcon />
            </button>
          </div>
        </section>

        <section className="marketing-section marketing-free-trial-section">
          <div
            className="marketing-free-trial-section-div"
            style={{
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          >
            <div className="marketing-free-trial-card">
              <div className="marketing-free-trial-content">
                <div className="marketing-free-trial-text">
                  <h2 className="marketing-free-trial-title">Start Your</h2>
                  <h2 className="marketing-free-trial-title">
                    Free 7-Day Trial
                  </h2>
                </div>
                <div className="marketing-free-trial-text">
                  <h2 className="marketing-free-trial-title">
                    Today & Claim A Complete
                  </h2>
                  <h2 className="marketing-free-trial-title">
                    Backbone of MBBS
                  </h2>
                </div>
                <p
                  className="marketing-free-trial-subtitle"
                  style={{ marginBottom: "8px" }}
                >
                  NMC Aligned - Learning Modules
                </p>
                <p
                  className="marketing-free-trial-subtitle"
                  style={{ marginTop: "0px" }}
                >
                  (All 19 Subjects)
                </p>
                <div className="marketing-free-trial-price">
                  <span className="marketing-price-strikethrough marketing-trust-badge-text">
                    ₹12,999/-
                  </span>
                  <span
                    className="marketing-price-strikethrough"
                    style={{ fontSize: "32px" }}
                  >
                    Lifetime Free Access
                  </span>
                </div>
                <p
                  className="marketing-free-trial-description"
                  style={{ marginBottom: 0 }}
                >
                  Never Juggle Notes Again. Get 3,000+ Concepts of AI-Curated,
                </p>{" "}
                <p className="marketing-free-trial-description">
                  {" "}
                  NMC - Aligned, Clinical-Integrated Notes - Covering Every
                  Subject From 1st Year to Final Year.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="marketing-section marketing-flow-chart-section">
          <div
            ref={containerRef}
            className="flow-chart-wrap"
            aria-hidden={false}
          >
            <svg
              className="flow-connectors"
              viewBox={`0 0 ${containerRef.current?.clientWidth || 1200} ${
                containerRef.current?.clientHeight || 420
              }`}
              preserveAspectRatio="none"
              aria-hidden
            >
              <defs>
                <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow
                    dx="0"
                    dy="8"
                    stdDeviation="18"
                    floodColor="rgba(0,0,0,0.06)"
                  />
                </filter>
              </defs>

              {lines.map((ln) => {
                const active =
                  hovered && (hovered === ln.from || hovered === ln.to);
                return (
                  <path
                    key={ln.id}
                    d={ln.d}
                    stroke="var(--flow-line-color)"
                    strokeWidth={active ? 4 : 2.6}
                    strokeDasharray="8 8"
                    fill="none"
                    className={`flow-line ${active ? "active" : ""}`}
                    style={{ stroke: `var(${ln.colorVar})` }}
                    pointerEvents="none"
                  />
                );
              })}
            </svg>

            {concepts.map((f) => (
              <div
                key={f.id}
                ref={(el) => (refs.current[f.id] = el)}
                className={`feature-box ${f.variant} ${
                  hovered === f.id ? "hovered" : ""
                }`}
                style={{ left: f.left, top: f.top }}
                onMouseEnter={() => setHovered(f.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <div
                  className="feature-text"
                  dangerouslySetInnerHTML={{
                    __html: f.text.replace(/\n/g, "<br/>"),
                  }}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="marketing-section marketing-start-section">
          <div className="marketing-hero-cta">
            <Link href="/signUp">
              <Button className="marketing-cta-button">
                Start 7 Days Free Trial Today!
              </Button>
            </Link>
            <div className="marketing-hero-caption">
              Start in 30 seconds — No Card Required
            </div>
            <div className="marketing-hero-note">
              Once unlocked, they’re yours to keep forever - even if you cancel.
            </div>
          </div>
        </section>

        <section className="marketing-section marketing-pricing-section">
          <div className="marketing-container">
            <div className="marketing-pricing-header">
              <div className="marketing-trust-badge">
                <Typography className="marketing-trust-badge-text">
                  Price Plan
                </Typography>
              </div>
              <div className="marketing-price-title">Choose the Plan</div>
              <div className="marketing-price-title">
                That Fits Your{" "}
                <span className="marketing-price-highlight">MBBS Journey</span>
              </div>
              <p className="marketing-price-subtitle">
                Whether you're starting 1st year or preparing for final exams,
              </p>
              <p className="marketing-price-subtitle">
                Medsy offers flexible plans - so you only pay for what you need.
              </p>
              <div className="marketing-year-tabs-wrapper">
                <div
                  className="marketing-year-tabs"
                  role="tablist"
                  aria-label="Select year"
                >
                  {years.map((year) => {
                    const isActive = selectedYear === year;
                    return (
                      <button
                        key={year}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        tabIndex={0}
                        className={`marketing-year-button ${
                          isActive ? "marketing-price-selected-btn active" : ""
                        }`}
                        onClick={() => handleSelectYear(year)}
                      >
                        {year}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="marketing-pricing-grid" role="list">
              {displayedPlans.map((plan) => (
                <article
                  key={plan.duration}
                  className={`marketing-pricing-card ${
                    plan.recommended ? "recommended" : ""
                  }`}
                  role="listitem"
                  aria-label={`${plan.duration} plan`}
                >
                  {plan.recommended && (
                    <div className="marketing-pricing-badge">Recommended</div>
                  )}

                  <div className="marketing-pricing-duration">
                    {plan.duration}
                  </div>

                  <div className="marketing-pricing-original">
                    ₹{plan.originalPrice}
                  </div>

                  <div className="marketing-pricing-price">₹{plan.price}</div>

                  <div className="marketing-pricing-perday">
                    ({plan.perDay}/Day)
                  </div>

                  {plan.savings && (
                    <div className="marketing-pricing-savings">
                      Save: ₹{plan.savings}
                    </div>
                  )}
                </article>
              ))}
            </div>

            <div className="marketing-pricing-disclaimer">
              * Taxes are calculated at the time of payment.
            </div>
          </div>
        </section>

        <section className="marketing-section marketing-no-matter-section">
          <div className="marketing-pricing-features">
            <div className="features-inner">
              <h3 className="features-title">
                No matter what you choose, every Medsy plan comes with
              </h3>
              <div className="features-grid">
                <ul className="features-list">
                  {featuresLeft.map((item) => (
                    <li key={item}>
                      <Image
                        src="/assests/svg/checkSmall.svg"
                        alt="check"
                        width={16}
                        height={16}
                        className="check-icon"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
                <ul className="features-list">
                  {featuresRight.map((item) => (
                    <li key={item}>
                      <Image
                        src="/assests/svg/checkSmall.svg"
                        alt="check"
                        width={16}
                        height={16}
                        className="check-icon"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="marketing-section marketing-why-works-section">
          <h2 className="marketing-why-works-title">
            <span className="marketing-why-black">Why Medsy </span>{" "}
            <span className="marketing-why-green"> Plan Works For You</span>
          </h2>
          <div className="marketing-why-works-grid">
            {whyMedsyFeatures.map((feature, index) => (
              <div key={index} className="marketing-why-works-card">
                <Image
                  src={feature.icon}
                  alt={feature.title}
                  width={48}
                  height={48}
                  className="marketing-why-works-icon"
                />
                <p className="marketing-why-works-text">{feature.title}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="marketing-section marketing-faq-section">
          <h2 className="marketing-faq-title">
            <span className="marketing-faq-black">Got Questions?</span>{" "}
            <span className="marketing-faq-green">We've Got Answers. </span>
          </h2>
          <div className="marketing-faq-subtitle">
            Everything MBBS Students Ask Before Starting Medsy
          </div>
          <FaqDetails faqleftData={qaLeftData} faqRightData={qaRightData} />
        </section>
      </div>
    </div>
  );
};

export default MarketingPageContent;

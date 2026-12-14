import "../../styles/scss/marketing.scss";
import Image from "next/image";
import Link from "next/link";
import Button from "@mui/material/Button";
import { Typography } from "@mui/material";
import { LandingPageScrollToTop } from "../../common/commonLandingPageHeader";
import TestimonialsComponent from "../../components/testimonialsComponent";
import CorePillarsComponent from "../../components/corePillarsComponent";
import FaqDetails from "../../components/faqDetails";
import PriceCardComponent from "../../components/priceCardComponent";
import CollegeCardSlides from "../../components/collegeCardSlides";
import Smartfeatures from "../../components/smartfeatures";
import MarketingFlowChart from "../../components/marketingFlowChart";

const features = [
  {
    title: "Adaptive\nLearning Paths",
    icon: "/assests/svg/adaptiveImage.svg",
    iconBackground: "#FDD8E0",
    border: "#FFE1E7",
  },
  {
    title: "NMC Aligned -\nLearning Modules",
    icon: "/assests/svg/nmcImage.svg",
    iconBackground: "#FFEFCE",
    border: "#FFEFCE",
  },
  {
    title: "Spaced Repetition\nand Active Recall",
    icon: "/assests/svg/repitationImage.svg",
    iconBackground: "#D5E4FF",
    border: "#D5E4FF",
  },
  {
    title: "Clinical Case\nIntegration",
    icon: "/assests/svg/clinicalImage.svg",
    iconBackground: "#FFF7DA",
    border: "#FFEDB4",
  },
  {
    title: "Intellectual\nEngagement Modules",
    icon: "/assests/svg/intellectualImage.svg",
    iconBackground: "#E3F4BA",
    border: "#E3F4BA",
  },
  {
    title: "24/7 AI Tutor\nAccess",
    icon: "/assests/svg/aiTutorImage.svg",
    iconBackground: "#C1F8E9",
    border: "#C1F8E9",
  },
  {
    title: "Progressive PG\nPreparation",
    icon: "/assests/svg/progressiveImage.svg",
    iconBackground: "#F5E2FE",
    border: "#F5E2FE",
  },
  {
    title: "Performance\nAnalytics",
    icon: "/assests/svg/performanceImage.svg",
    iconBackground: "#C3F7FB",
    border: "#C3F7FB",
  },
  {
    title: "Expert Video\nInsights",
    icon: "/assests/svg/expertImage.svg",
    iconBackground: "#E6E4FC",
    border: "#E6E4FF",
  },
];

const items = [
  {
    title: "3000+ Concepts",
    description: "15000+ High-yield images and <br/>15000+ Lesson MCQs",
    icon: "/assests/svg/lessonMcq.svg",
    bg: "#DA072F",
    border: "#FED9E0",
    boxShadow: "0 11px 15.5px 0 #FFE6EA",
  },
  {
    title: "60+ Subject Exams",
    description: "(19 subjects) with <br/>1,500+ Exam MCQs",
    icon: "/assests/svg/examMcq.svg",
    bg: "#B36200",
    border: "#FFF4CD",
    boxShadow: "0 11px 15.5px 0 #FFF4CE",
  },
  {
    title: "350+ Test series",
    description: "5,000+ Test MCQs",
    icon: "/assests/svg/testMcq.svg",
    bg: "#00B7C6",
    border: "#C3F7FB",
    boxShadow: "0 11px 15.5px 0 #C5FFE8",
  },
];

const comparisonData = {
  without: [
    {
      title: "Information Overload",
      description: "Scattered notes, multiple sources, no focus",
    },
    {
      title: "Passive learning & Poor Retention",
      description: "Watching videos for hours but can't recall later",
    },
    {
      title: "No Personalization",
      description: "Generic learning that doesn't match individual needs",
    },
    {
      title: "Late PG Preparation",
      description:
        "Starting entrance prep only in final year when it's too late",
    },
    {
      title: "Wasting Hours on Planning",
      description:
        "Endless time deciding what to study, how much and for how long - not actually learning.",
    },
  ],
  with: [
    {
      title: "NMC Aligned - Learning Modules",
      description: "AI-curated content across all subjects in one place",
      icon: "/assests/svg/withMedsy1.svg",
    },
    {
      title: "Active Recall & Spaced Repetition",
      description: "Scientific learning for permanent memory",
      icon: "/assests/svg/withMedsy2.svg",
    },
    {
      title: "Adaptive Learning Paths",
      description: "AI that learns your strengths and gaps in real-time",
      icon: "/assests/svg/withMedsy3.svg",
    },
    {
      title: "Year-wise PG Alignment",
      description: "Build PG mindset and skills from day one",
      icon: "/assests/svg/withMedsy4.svg",
    },
    {
      title: "Saves 3-4 Hours Daily",
      description:
        "Smart, adaptive plans made for you - so you study faster, smarter and with zero guesswork",
      icon: "/assests/svg/withMedsy5.svg",
    },
  ],
};

const corePillars = [
  {
    title: "Adaptive Learning <br/>Paths",
    description:
      "Study plans that change as you learn. <br/><br/>Spend less time on what you know; master your weak spots with targeted resources and instant adjustments.",
    color: "#AD6CCC",
    border: "#F5E2FE",
    background: " linear-gradient(0deg, #F4DEFF 0%, #FFF 50%)",
    icon: "/assests/svg/features1.svg",
    hoverIcon: "/assests/svg/features1HoverIcon.svg",
  },
  {
    title: "NMC Aligned Learning Modules & High yield resources",
    description:
      "All 3,000+ concepts in one place, NMC - aligned and doctor verified.<br/><br/>Includes 15,000+ clinical images, diagrams, and flowcharts - never waste time juggling PDFs and multiple apps.",
    color: "#F9B216",
    border: "#FDEBB0",
    background: "linear-gradient(0deg, #FFEFCA 1.87%, #FFF 50.94%)",
    icon: "/assests/svg/features2.svg",
    hoverIcon: "/assests/svg/features2HoverIcon.svg",
  },
  {
    title: "Spaced Repetition & Active Recall",
    description:
      "Built-in MCQs and smart reminders ensure up to 70% better retention.<br/><br/>No more frantic last - minute mugging - learn it for life.",
    color: "#A0CD1B",
    border: "#E4F5BA",
    background: " linear-gradient(181deg, #FFF 37.07%, #F6FFDC 68.34%)",
    icon: "/assests/svg/features3.svg",
    hoverIcon: "/assests/svg/features3HoverIcon.svg",
  },
  {
    title: "24/7 AI Tutor",
    description:
      "Get answers fast - anytime, even at 2 AM.<br/><br/>Instant support like having a senior or professor on call - always accurate, always there.",
    color: "#DF6B00",
    border: "#FFE6CE",
    background: " linear-gradient(180deg, #FFF 50%, #FFDCBB 100%)",
    icon: "/assests/svg/features4.svg",
    hoverIcon: "/assests/svg/features4HoverIcon.svg",
  },
  {
    title: "Cognitive Mastery <br/>Analytics",
    description:
      "Track what you truly understand - so you know exactly where to improve, topic by topic.<br/><br/>Get real-time insight into your direct comprehension, critical thinking, reasoning skills, and clinical understanding by topic.",
    color: "#3AC29D",
    border: "#CFF7EC",
    background: "linear-gradient(180deg, #FFF 50%, #B2FFEA 100%)",
    icon: "/assests/svg/features5.svg",
    hoverIcon: "/assests/svg/features5HoverIcon.svg",
  },
  {
    title: "Clinical Case <br/>Integration",
    description:
      "Every topic comes alive through real patient scenarios.<br/><br/>Connect theory to clinical decision-making from Day 1.",
    color: "#0DDAE9",
    border: "#C2FBFF",
    background: " linear-gradient(180deg, #FFF 50%, #B0FAFF 100%)",
    icon: "/assests/svg/features6.svg",
    hoverIcon: "/assests/svg/features6HoverIcon.svg",
  },
  {
    title: "Intellectual <br/>Engagement Modules",
    description:
      "Turn passive reading into active learning.<br/><br/>Practice with Assertion & Reasoning, True/False, Match the Following, and Justify questions - so you don’t just remember, you understand.<br/><br/>Think like a doctor.",
    color: "#ED5A89",
    border: "#F6E0E7",
    background: "linear-gradient(180deg, #FFF 50%, #FFDCE7 100%)",
    icon: "/assests/svg/features7.svg",
    hoverIcon: "/assests/svg/features7HoverIcon.svg",
  },
  {
    title: "Exams & <br/>Test Series",
    description:
      "This isn’t just practice. It’s exam prep that actually prepares you.<br/><br/>Access 60+ subject exams, 350+ test series, 7,500+ MCQs and instant feedback to learn from every mistake.",
    color: "#5E6FF4",
    border: "#E4E7FF",
    background: " linear-gradient(180deg, #FFF 50%, #D5DAFF 100%)",
    icon: "/assests/svg/features8.svg",
    hoverIcon: "/assests/svg/features8HoverIcon.svg",
  },
  {
    title: "Expert Video Insights",
    description:
      "Curated playlists of the best medical educators - embedded topic-wise inside Medsy. <br/><br/>Multiple teaching styles, deeper clarity, zero search time. No distractions, just focused learning.",
    color: "#FB5A5A",
    border: "#FFE2E2",
    background: " linear-gradient(0deg, #FFDADA 0%, #FFF 50%)",
    icon: "/assests/svg/features9.svg",
    hoverIcon: "/assests/svg/features9HoverIcon.svg",
  },
];

const testimonials = [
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
    avatar: "/assests/svg/noneImageIcon.svg",
  },
  {
    name: "Senthil",
    year: "1st Year MBBS",
    college: "(SRIHER)",
    rating: 4,
    text: "Clinical case integration helped me connect theory to practice from day one. I feel more prepared for my clinical years already.",
    avatar: "/assests/svg/noneImageIcon.svg",
  },
  {
    name: "Vikram Singh",
    year: "3rd Year MBBS",
    college: "Chettinad College",
    rating: 4,
    text: "Starting PG prep from 1st year through Medsy was the best decision. I'm already comfortable with NEET PG patterns and my confidence is sky-high.",
    avatar: "/assests/svg/vikramImage.svg",
  },
  {
    name: "Arulmozhi",
    year: "2nd Year MBBS",
    college: "ACS Medical College",
    rating: 5,
    text: "The smart notes feature is incredible. All subjects in one place, beautifully organized. I save about 4 hours daily that I used to waste searching for resources.",
    avatar: "/assests/svg/arulmozhiImage.svg",
  },
];

const concepts = [
  {
    id: "f1",
    text: "3,000+\nConcepts",
    variant: "purple",
    left: "13%",
    top: "6%",
  },
  {
    id: "f2",
    text: "Complete Curricular\nCoverage",
    variant: "yellow",
    left: "39%",
    top: "6%",
  },
  {
    id: "f3",
    text: "NMC & CBME\nCompliant",
    variant: "green",
    left: "64%",
    top: "6%",
  },
  {
    id: "f4",
    text: "15,000+ High-Yield\nImages",
    variant: "cyan",
    left: "26%",
    top: "36%",
  },
  {
    id: "f5",
    text: "Year-Wise\nStructured Modules",
    variant: "pink-large",
    left: "52%",
    top: "36%",
  },
  {
    id: "f6",
    text: "AI Curated +\nDoctors Reviewed",
    variant: "blue",
    left: "13%",
    top: "66%",
  },
  {
    id: "f7",
    text: "NEET PG + University\nExam Ready",
    variant: "light-pink",
    left: "39%",
    top: "66%",
  },
  {
    id: "f8",
    text: "Mobile - Friendly",
    variant: "sky-blue",
    left: "64%",
    top: "66%",
  },
];

const connections = [
  { from: "f1", to: "f4", colorVar: "--line-purple" },
  { from: "f1", to: "f2", colorVar: "--line-purple" },
  { from: "f2", to: "f5", colorVar: "--line-yellow" },
  { from: "f3", to: "f5", colorVar: "--line-green" },
  { from: "f4", to: "f5", colorVar: "--line-cyan" },
  { from: "f4", to: "f6", colorVar: "--line-cyan" },
  { from: "f5", to: "f7", colorVar: "--line-pink" },
  { from: "f8", to: "f5", colorVar: "--line-cyan" },
  { from: "f6", to: "f7", colorVar: "--line-blue" },
  { from: "f7", to: "f8", colorVar: "--line-pink" },
];

const pricingData = {
  "First Year": [
    {
      duration: "3 Months",
      originalPrice: "4,999.00",
      price: "3,499",
      perDay: "₹38.88",
    },
    {
      duration: "6 Months",
      originalPrice: "9,999.00",
      price: "5,999",
      perDay: "₹33.33",
    },
    {
      duration: "12 Months",
      originalPrice: "19,999.00",
      price: "7,999",
      perDay: "₹22.92",
      savings: "12,000",
      recommended: true,
    },
    {
      duration: "15 Months",
      originalPrice: "24,999.00",
      price: "8,999",
      perDay: "₹19.73",
    },
  ],
};

const featuresLeft = [
  "NMC Aligned Learning Modules (Lifetime Free Access)",
  "Adaptive Learning Paths",
  "Cognitive Mastery Analytics",
  "Expert Video Insights",
  "350+ Test series with 5,000+ Test MCQs",
];

const featuresRight = [
  "24/7 AI Tutor",
  "Spaced Repetition & Active Recall",
  "Clinical Case Integration",
  "3000+ Concepts with 15000+ high-yield images",
  "60+ Subject Exams (19 subjects) with 1,500+ Exam MCQs",
];

const whyMedsyFeatures = [
  {
    icon: "/assests/svg/whyMedsy1.svg",
    title: "Pay only for what you need - start, switch, or upgrade anytime.",
  },
  {
    icon: "/assests/svg/whyMedsy2.svg",
    title: "Daily cost as low as a cup of chai.",
  },
  {
    icon: "/assests/svg/whyMedsy3.svg",
    title:
      "Lifetime Access to NMC Aligned Learning Modules for free even post trial.",
  },
  {
    icon: "/assests/svg/whyMedsy4.svg",
    title: "No risk, no commitment - explore all features for 7 days FREE.",
  },
];

const qaLeftData = [
  {
    faqQuestion:
      "Is Medsy really free for 7 days? Do I need to enter my credit card?",
    faqAnswer:
      "Yes, the 7-day trial is completely free — no credit card required. You can explore everything and cancel anytime with zero charges.",
  },
  {
    faqQuestion:
      "Will I lose the NMC Aligned Learning Modules if I cancel after the trial?",
    faqAnswer:
      "No! If you unlock them during your trial, they’re yours for life - even if you cancel. No hidden tricks.",
  },
  {
    faqQuestion:
      "How is Medsy different from YouTube, Telegram groups, or free PDFs?",
    faqAnswer:
      "Unlike passive videos or random notes, Medsy is interactive, personalised, and adaptive — it learns you, guides your progress, and builds clinical thinking from Day 1.",
  },
  {
    faqQuestion: "Can I use Medsy on my phone? I don't have a laptop.",
    faqAnswer:
      "Yes! Medsy is built for smartphones - study anytime, anywhere. Just like WhatsApp or Instagram.",
  },
  {
    faqQuestion: "Will Medsy help me in university exams as well as NEET PG?",
    faqAnswer:
      "Absolutely. It aligns with the NMC curriculum for university exams and integrates NEET PG-style MCQs, patterns, and high-yield topics — so you prepare for both at once.",
  },
];

const qaRightData = [
  {
    faqQuestion:
      "Is the AI tutor accurate? What if it gives me wrong medical information?",
    faqAnswer:
      "Medsy’s AI is trained on trusted sources, NMC guidelines, and reviewed by doctors. It’s not here to replace your textbooks - but to help you understand faster, remember longer, and use what you learn — so you rely on them less.",
  },
  {
    faqQuestion: "How much time do I need to spend on Medsy daily?",
    faqAnswer:
      "Just 30–60 minutes a day. Medsy saves you 3–4 hours daily by replacing guesswork with smart, adaptive plans.",
  },
  {
    faqQuestion: "Is the content updated if NMC changes the syllabus?",
    faqAnswer:
      "Yes! Medsy updates automatically with any CBME or NMC changes — so you never miss a new topic or competency.",
  },
  {
    faqQuestion: "Can I share my account with my friends to save money ?",
    faqAnswer:
      "Not really. Medsy is designed to adapt to your learning style, strengths, and pace — so sharing your account means you both miss out on the personalisation that makes it work so well. We want every student to get the full benefit — just like you are.",
  },
  {
    faqQuestion:
      "What happens after the 7-day trial? Can I get a refund if I’m not satisfied?",
    faqAnswer:
      "After 7 days, you can choose a plan or cancel. No automatic charges. And if you’re not happy, cancel anytime — no questions asked.",
  },
];

const DesktopMarketingPage = () => {
  return (
    <div className="marketing-page-main-container">
      <>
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
                Meet Medsy - India's First NMC Aligned AI Tutor that adapts to
                you and guides you from 1st year to NEET PG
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
                    Start 7 Days Free Trial Today !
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
                width={475}
                height={480}
                priority
                objectFit="contain"
              />
            </div>
          </div>
        </section>
        <div className="marketing-content-wrapper">
          <section className="marketing-section marketing-colleges-section">
            <CollegeCardSlides />
          </section>

          <section
            className="marketing-section marketing-features-section"
            id="features-section"
          >
            <Smartfeatures features={features} />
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
                          <div
                            className="cardTitle"
                            dangerouslySetInnerHTML={{ __html: it.description }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rightCol">
                  <div className="image-wrapper">
                    <Image
                      src={"/assests/png/groupOfDocter.png"}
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
                  style={{ marginBottom: "10px" }}
                >
                  <Typography className="marketing-trust-badge-text">
                    Let's Be Real
                  </Typography>
                </div>
                <h2
                  className="marketing-section-title"
                  id="desktop-view-element"
                  style={{
                    display: "flex",
                  }}
                >
                  <div className="underline-div">
                    <span className="marketing-highlight">MBBS</span>
                    <Image
                      id="desktop-view-element"
                      alt="alt"
                      src={"/assests/svg/138Underline.svg"}
                      width={138}
                      height={7}
                    />{" "}
                  </div>
                  doesn't just test
                </h2>
                <h2
                  className="marketing-section-title knowledge-text "
                  id="desktop-view-element"
                  style={{
                    display: "flex",
                  }}
                >
                  your{" "}
                  <div className="underline-div">
                    <span className="marketing-highlight">knowledge</span>
                    <Image
                      id="desktop-view-element"
                      alt="alt"
                      src={"/assests/svg/276Underline.svg"}
                      width={276}
                      height={7}
                    />
                  </div>
                </h2>
                <h2
                  className="marketing-section-title"
                  id="mobile-view-element"
                >
                  <span
                    className="marketing-highlight"
                    style={{ paddingRight: "7px" }}
                  >
                    MBBS
                  </span>
                  doesn't
                </h2>
                <h2
                  className="marketing-section-title knowledge-text"
                  id="mobile-view-element"
                >
                  just test your{" "}
                  <span className="marketing-highlight">knowledge</span>
                </h2>
                <p
                  className="marketing-section-subtitle-black"
                  style={{
                    marginTop: "25px",
                  }}
                >
                  It tests your mental strength, your sleep, your willpower,
                  year after year. And the numbers don't lie. Burnout doesn't
                  start in the final year, it builds - silently from 1st year
                  onward.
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

          <section className=" marketing-quote-section marketing-section">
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
                    src={"/assests/svg/interStudent.svg"}
                    alt="Medical student surprised by exam results"
                    width={324}
                    height={420}
                    layout="responsive"
                    objectFit="contain"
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
            <div className="marketing-comparison-section-div">
              <div className="marketing-comparison-header">
                <div className="marketing-section-eyebrow">Studying Hard?</div>
                <h2 className="marketing-section-title">
                  Maybe It's Time to Study Smart.
                </h2>
                <p className="marketing-section-subtitle">
                  With the right support, you can learn faster, remember longer,
                  and stress less.
                </p>
                <Image
                  alt="alt"
                  src={"/assests/svg/752Underline.svg"}
                  id="desktop-view-element"
                  width={752}
                  height={7}
                  className="underline-img"
                />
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
                      <span className="card-symbol card-symbol--with">✓</span>{" "}
                      With Medsy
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
                  src={"/assests/png/overwhelmedImage.png"}
                  alt="Medsy logo"
                  width={514}
                  height={616}
                  className="marketing-cta-image"
                />
              </div>
              <div className="marketing-cta-text">
                <h3>Ready to Stop Feeling Overwhelmed?</h3>
                <p>Discover How Medsy Can Transform Your Learning Today !</p>
                <Link href="/signUp">
                  <Button className="marketing-cta-button large">
                    Start 7 Days Free Trial Today !
                  </Button>
                </Link>
                <div className="marketing-start-text">
                  Start in 30 Seconds — No Card Required
                </div>
              </div>
            </div>
          </section>

          <section className="marketing-pillars-section marketing-section">
            <CorePillarsComponent corePillars={corePillars} />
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

          <section className="marketing-section marketing-testimonials-section">
            <TestimonialsComponent testimonials={testimonials} />
          </section>

          <section className="marketing-free-trial-section">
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
            <MarketingFlowChart concepts={concepts} />
          </section>

          <section className="marketing-section marketing-start-section">
            <div className="marketing-hero-cta">
              <Link href="/signUp">
                <Button className="marketing-cta-button">
                  Start 7 Days Free Trial Today !
                </Button>
              </Link>
              <div className="marketing-hero-caption">
                Start in 30 seconds — No Card Required
              </div>
              <div className="marketing-hero-note">
                Once unlocked, they’re yours to keep forever - even if you
                cancel.
              </div>
            </div>
          </section>

          <section
            className="marketing-section marketing-pricing-section"
            id="pricing"
          >
            <PriceCardComponent pricingData={pricingData} />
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
            <div className=" marketing-why-works-section-div">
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
            </div>
          </section>
          <section
            className="marketing-section marketing-faq-section"
            id="faqs"
          >
            <div className="marketing-faq-section-division">
              <h2
                className="marketing-faq-title"
                style={{ display: "flex", justifyContent: "center" }}
              >
                <span className="marketing-faq-black">Got Questions?</span>{" "}
                <div className="underline-div">
                  <span className="marketing-faq-green">
                    We've Got Answers.{" "}
                  </span>
                  <Image
                    id="desktop-view-element"
                    alt="alt"
                    src={"/assests/svg/331Underline.svg"}
                    width={331}
                    height={7}
                  />
                </div>
              </h2>
              <div className="marketing-faq-subtitle">
                Everything MBBS Students Ask Before Starting Medsy
              </div>
              <FaqDetails faqleftData={qaLeftData} faqRightData={qaRightData} />
            </div>
          </section>
        </div>
      </>
    </div>
  );
};

export default DesktopMarketingPage;

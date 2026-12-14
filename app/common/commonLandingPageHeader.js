"use client";
import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import "../styles/scss/app.scss";
import "../styles/scss/common/commonLandingPageHeader.scss";
import Image from "next/image";
import { useRouter } from "next/navigation";
const LandingPageTabs = dynamic(() => import("../components/landingPageTabs"), {
  ssr: false,
});
import Link from "next/link";
import Button from "@mui/material/Button";
import { usePathname } from "next/navigation";

export function LandingPageScrollToTop() {
  useEffect(() => {
    const scrollTargets = [
      ".medsy-landing-page-main-container",
      ".marketing-page-main-container",
    ];

    const element = scrollTargets
      .map((selector) => document.querySelector(selector))
      .find((selected) => selected);
    if (element) {
      element.classList.add("scroll-offset");
      element.scrollIntoView();
    }
  }, []);
  return null;
}

const CommonLandingPageHeader = () => {
  const pathname = usePathname();
  // const searchParams = useSearchParams();
  // const tab = Number(searchParams.get("tab") || 0);

  // const tab = 0;

  const isMarketingPage = pathname.includes("/MBBSStudents");

  const [tab, setTab] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let tabUpdateTimer;
    const readTab = () => {
      window.clearTimeout(tabUpdateTimer);
      // History may change during Next.js insertion effects; update after commit.
      tabUpdateTimer = window.setTimeout(() => {
        const params = new URLSearchParams(window.location.search);
        setTab(Number(params.get("tab") || 0));
      }, 0);
    };

    readTab();

    const origPush = history.pushState;
    const origReplace = history.replaceState;
    const pushState = function (...args) {
      const result = origPush.apply(this, args);
      window.dispatchEvent(new Event("urlchange"));
      return result;
    };
    const replaceState = function (...args) {
      const result = origReplace.apply(this, args);
      window.dispatchEvent(new Event("urlchange"));
      return result;
    };
    history.pushState = pushState;
    history.replaceState = replaceState;

    window.addEventListener("popstate", readTab);
    window.addEventListener("urlchange", readTab);

    return () => {
      window.clearTimeout(tabUpdateTimer);
      window.removeEventListener("popstate", readTab);
      window.removeEventListener("urlchange", readTab);
      if (history.pushState === pushState) history.pushState = origPush;
      if (history.replaceState === replaceState) history.replaceState = origReplace;
    };
  }, []);

  const router = useRouter();

  const handleMenuClick = (tabIndex) => {
    setMobileMenuOpen(false);

    window.dispatchEvent(
      new CustomEvent("marketing-scroll", { detail: tabIndex }),
    );
  };

  if (isMarketingPage) {
    return (
      <>
        <div
          className={
            isMarketingPage
              ? "header-wrapper marketing-header-wrapper"
              : "header-wrapper"
          }
        >
          <header className="marketing-header">
            <div className="marketing-header-left">
              <Link href="/">
                <Image
                  src="/assests/svg/entireMedsyLogo.svg"
                  alt="Medsy Logo"
                  width={144}
                  height={48}
                />
              </Link>
            </div>

            <div className="marketing-right-side-part">
              {/* Desktop Nav */}
              <nav className="marketing-header-nav">
                <a href="#features-section">Features</a>
                <a href="#pricing">Pricing</a>
                <a href="#faqs">FAQ’s</a>
              </nav>

              <Link
                href="/signUp"
                className="marketing-header-link desktop-header-link"
              >
                <Button className="marketing-header-cta-btn">
                  Start Free Trial
                </Button>
              </Link>

              {/* Mobile Hamburger */}
              <div className="marketing-header-right">
                {!mobileMenuOpen ? (
                  <img
                    onClick={() => setMobileMenuOpen(true)}
                    src={"/assests/svg/marketigBreadCrumImg.svg"}
                  ></img>
                ) : (
                  <img
                    onClick={() => setMobileMenuOpen(false)}
                    src={"/assests/svg/marketingMenuCloseImg.svg"}
                  ></img>
                )}
              </div>
            </div>
          </header>
        </div>

        {/* 🔥 MOBILE MENU (IMPORTANT: OUTSIDE header-wrapper) */}
        {mobileMenuOpen && (
          <div className="mobile-menu-overlay">
            {/* <div className="mobile-menu-header">
                <Image
                  src="/assests/svg/entireMedsyLogo.svg"
                  alt="logo"
                  width={120}
                  height={40}
                />
                <button onClick={() => setMobileMenuOpen(false)}>✕</button>
              </div> */}

            <ul className="mobile-menu-list">
              <li onClick={() => handleMenuClick(0)}>
                <img src={"/assests/svg/marketingMenuHome.svg"}></img>Home
              </li>
              <li onClick={() => handleMenuClick(1)}>
                {" "}
                <img src={"/assests/svg/marketingMenuDemo.svg"}></img>Demo Video
              </li>
              <li onClick={() => handleMenuClick(2)}>
                {" "}
                <img src={"/assests/svg/marketingMenuTestimonials.svg"}></img>
                Testimonials
              </li>
              <li onClick={() => handleMenuClick(3)}>
                {" "}
                <img src={"/assests/svg/marketingMenuWhyus.svg"}></img>Why us?
              </li>
              <li onClick={() => handleMenuClick(4)}>
                {" "}
                <img src={"/assests/svg/marketingMenuFeature.svg"}></img>
                Features
              </li>
              <li onClick={() => handleMenuClick(5)}>
                {" "}
                <img src={"/assests/svg/marketingMenuBonus.svg"}></img>Bonus
              </li>
              <li onClick={() => handleMenuClick(5)}>
                {" "}
                <img src={"/assests/svg/marketingMenuPricing.svg"}></img>Pricing
              </li>
              <li onClick={() => handleMenuClick(6)}>
                {" "}
                <img src={"/assests/svg/marketingMenuFaq.svg"}></img>FAQs
              </li>
            </ul>

            <Link href="/signUp" className="marketing-header-link">
              <Button className="marketing-header-cta-btn">
                Start Free Trial
              </Button>
            </Link>
          </div>
        )}
      </>
    );
  }

  return pathname.includes("terms-and-conditions") ||
    pathname.includes("privacy-policy") ||
    pathname.includes("/cancelpolicy") ||
    pathname.includes("/refundpolicy") ||
    pathname.includes("/our-team") ||
    pathname.includes("/aboutus") ||
    pathname.includes("/coursehome") ||
    pathname.includes("/blog") ||
    pathname.includes("/coursedetails") ||
    pathname.includes("/yearwise") ||
    pathname === "/" ? (
    <div className="header-wrapper">
      <div className="medsy-landing-page-header">
        <div className="medsy-header-left-section">
          <div className="header-medsy">
            <Link href={"/"}>
              <Image
                id="desktop-view-element"
                alt="Logo"
                src="/assests/svg/header-logo.svg"
                width={157}
                height={55}
                style={{
                  marginTop: "-20px",
                  alignSelf: "flex-start",
                }}
              />
            </Link>
            <Link href={"/"}>
              <Image
                id="mobile-view-element"
                alt=""
                src="/assests/svg/medsyMobileViewLogo.svg"
                width={109}
                height={36}
              />
            </Link>
          </div>

          <LandingPageTabs />
        </div>
        <div className="medsy-header-right-section">
          <Link href="/">
            <Button className="landing-page-new-btn">New</Button>
          </Link>
          {/* <Link href={"/signIn"}>
            <Button
              className={` ${
                tab === 0
                  ? "landing-page-coonect-btn"
                  : "landing-page-login-btn"
              } `}>
              {tab === 0 ? "Log in / Sign up" : "Login"}
            </Button>
          </Link> */}
          <Link
            href={tab === 0 ? "/signIn" : "https://admin.medsy.ai/login"}
            target={tab === 0 ? "_self" : "_self"}
          >
            <Button
              className={` ${
                tab === 0
                  ? "landing-page-coonect-btn"
                  : "landing-page-login-btn"
              } `}
            >
              {tab === 0 ? "Log in / Sign up" : "Login"}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  ) : null;
};

export default CommonLandingPageHeader;

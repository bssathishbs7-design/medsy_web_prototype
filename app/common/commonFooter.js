"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Button from "@mui/material/Button";
import "../styles/scss/common/commonFooter.scss";
import { usePathname, useSearchParams } from "next/navigation";
import RequestDemoPopup from "../components/requestDemoPopup";
import { useTheme, useMediaQuery } from "@mui/material";

export const ScrollToTop = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const classNames = [
      ".about-us-main-container",
      ".blog-page-main-wrapper",
      ".terms-and-condition-main-wrapper",
      ".refund-policy-main-container",
      ".privacy-policy-main-wrapper",
      ".cancel-policy-main-container",
      ".medsy-landing-page-main-container",
      ".marketing-page-main-container",
    ];

    let checkCount = 0;
    const maxChecks = 20;
    const intervalTime = 300;

    const waitForElement = () => {
      const intervalId = setInterval(() => {
        const loaderElement = document.querySelector(".loader-container");
        if (loaderElement) return;

        const element = classNames
          .map((cls) => document.querySelector(cls))
          .find((el) => el !== null);

        if (element) {
          element.classList.add("scroll-offset");
          element.scrollIntoView({ behavior: "smooth", block: "start" });
          clearInterval(intervalId);
        } else if (checkCount >= maxChecks) {
          clearInterval(intervalId);
        }

        checkCount++;
      }, intervalTime);
    };

    waitForElement();
  }, [pathname, searchParams?.toString()]);

  return null;
};

const CommonFooter = ({ access }) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"), {
    noSsr: true,
  });

  const tab = Number(searchParams.get("tab") || 0);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const footerFollowImages = [
    "/assests/svg/footerFacebookIcon.svg",
    "/assests/svg/footerInstagramIcon.svg",
    "/assests/svg/footerYoutubeIcon.svg",
    "/assests/svg/footerLinkedInIcon.svg",
  ];

  // const tabs = Number(searchParams.get("tab") || 0);
  const isMarketingPage = pathname?.includes("/MBBSStudents");
  useEffect(() => {
    const updateScreenWidth = () => {
      const realWidth = window.innerWidth * window.devicePixelRatio;
      document.documentElement.style.setProperty(
        "--screen-width",
        `${realWidth}px`,
      );
    };

    updateScreenWidth();
    window.addEventListener("resize", updateScreenWidth);

    return () => window.removeEventListener("resize", updateScreenWidth);
  }, []);

  if (isMobile && isMarketingPage && !access) {
    return null;
  }

  const getRedirectUrl = (index) => {
    if (index === 0) {
      return "https://www.facebook.com/profile.php?id=61573035574800";
    } else if (index === 1) {
      return "https://www.instagram.com/medsyai";
    } else if (index === 2) {
      return "https://www.youtube.com/@MedsyAI";
    } else {
      return "https://www.linkedin.com/company/medsy-ai?trk=public_post_follow-view-profile";
    }
  };
  return pathname.includes("terms-and-conditions") ||
    pathname.includes("privacy-policy") ||
    pathname.includes("/cancelpolicy") ||
    pathname.includes("/refundpolicy") ||
    pathname.includes("/our-team") ||
    pathname.includes("/aboutus") ||
    pathname.includes("/coursehome") ||
    pathname.includes("/blog") ||
    pathname.includes("/coursedetails") ||
    pathname.includes("/MBBSStudents") ||
    pathname.includes("/yearwise") ||
    pathname === "/" ? (
    <div className="footer-wrapper">
      <div
        className={`landing-page-footer-container ${
          tab === 1 ? "institution-footer" : ""
        }`}
      >
        <ScrollToTop />
        <div className="landing-page-styled-img-wrapper">
          <Image
            id="desktop-view-element"
            className="landing-page-styled-img"
            alt="Styled background for desktop"
            src={"/assests/svg/landingPageStyledImg.svg"}
            width={670}
            height={198}
            priority
          />
          <Image
            id="mobile-view-element"
            className="landing-page-styled-img"
            alt="Styled background for mobile"
            src={"/assests/svg/landingPageMobileViewStyledImg.svg"}
            width={363}
            height={158}
            priority
          />
        </div>
        {/* <div className="footer-card-main-container">
        <Image
          id="desktop-view-element"
          className="footer-card-image"
          alt="alt"
          src={"/assests/svg/landingPageFooterCard.svg"}
          width={967}
          height={252}
        />
        <Image
          id="mobile-view-element"
          className="footer-card-image"
          alt="alt"
          src={"/assests/svg/mobileViewFooterCard.svg"}
          width={343}
          height={740}
        />
        <div className="footer-card-left-section">
          <Image
            id="desktop-view-element"
            alt="alt"
            src={"/assests/svg/aiRobotImg.svg"}
            width={392}
            height={427}
          />
          <Image
            id="mobile-view-element"
            alt="alt"
            src={"/assests/svg/aiRobotImg.svg"}
            width={330}
            height={360}
          />
        </div>
        <div className="footer-card-right-section">
          {isMarketingPage ? (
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
          ) : (
            <>
              <div id="desktop-view-element" className="footer-header-text">
                <span className="footer-green-bold-text">Begin</span> Your
                Journey <span className="footer-green-bold-text">with</span>
                <br /> Medsy.ai{" "}
                <span className="footer-green-bold-text">
                  - Clarity, Confidence, Mastery.
                </span>
              </div>

              <div id="mobile-view-element" className="footer-header-text">
                <span className="footer-green-bold-text">Begin</span> Your
                Journey{" "}
                <span className="footer-green-bold-text">
                  with
                  <br />
                </span>{" "}
                Medsy.ai <br />
                <span className="footer-green-bold-text">
                  Clarity, Confidence, <br />
                  Mastery.
                </span>
              </div>

              <div className="footer-botton-container">
                <Link href="/signIn">
                  <Button className="join-free-btn">Log in / Sign up</Button>
                </Link>
              </div>
            </>
          )}
        </div>
      </div> */}
        {tab !== 1 ? (
          <div className="footer-card-main-container">
            <Image
              id="desktop-view-element"
              className="footer-card-image"
              alt="alt"
              src={"/assests/svg/landingPageFooterCard.svg"}
              width={967}
              height={252}
            />
            {!access && (
              <Image
                id="mobile-view-element"
                className="footer-card-image"
                alt="alt"
                src={"/assests/svg/mobileViewFooterCard.svg"}
                width={343}
                height={740}
              />
            )}

            <div className="footer-card-left-section">
              <Image
                id="desktop-view-element"
                alt="alt"
                src={"/assests/svg/aiRobotImg.svg"}
                width={392}
                height={427}
              />
              <Image
                id="mobile-view-element"
                alt="alt"
                src={"/assests/svg/aiRobotImg.svg"}
                width={330}
                height={360}
              />
            </div>
            <div className="footer-card-right-section">
              {isMarketingPage ? (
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
              ) : (
                <>
                  <div id="desktop-view-element" className="footer-header-text">
                    <span className="footer-green-bold-text">Begin</span> Your
                    Journey <span className="footer-green-bold-text">with</span>
                    <br /> Medsy.ai{" "}
                    <span className="footer-green-bold-text">
                      - Clarity, Confidence, Mastery.
                    </span>
                  </div>

                  <div id="mobile-view-element" className="footer-header-text">
                    <span className="footer-green-bold-text">Begin</span> Your
                    Journey{" "}
                    <span className="footer-green-bold-text">
                      with
                      <br />
                    </span>{" "}
                    Medsy.ai <br />
                    <span className="footer-green-bold-text">
                      Clarity, Confidence, <br />
                      Mastery.
                    </span>
                  </div>

                  <div className="footer-botton-container">
                    <Link href="/signIn">
                      <Button className="join-free-btn">
                        Log in / Sign up
                      </Button>
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="footer-card-main-container institution-container">
            <Image
              id="desktop-view-element"
              className="footer-card-image"
              alt="alt"
              src={"/assests/svg/landingPageFooterCard.svg"}
              width={874}
              height={254}
            />
            <Image
              id="mobile-view-element"
              className="footer-card-image"
              alt="alt"
              src={"/assests/svg/institutionMobileFooterCard.svg"}
              width={371}
              height={553}
            />
            <div className="institution-footer-section">
              <div className="elevate-campus-text">
                Elevate Your Campus with{" "}
                <span className="elevation-highlight-text">
                  AI-First Learning.
                  <Image
                    id="desktop-view-element"
                    className="elavate-underline-image"
                    alt="alt"
                    src={"/assests/svg/underlineImg.svg"}
                    width={303}
                    height={7}
                  />
                  <Image
                    id="mobile-view-element"
                    className="elavate-underline-image"
                    alt="alt"
                    src={"/assests/svg/mobileViewUnderlineImg.svg"}
                    width={212}
                    height={8}
                    objectFit="cover"
                  />
                </span>
              </div>
              <div className="elevation-content-text">
                See how Medsy.ai transforms faculty workflows, boosts student
                retention, and delivers measurable mastery for NAAC & NIRF
                excellence.
              </div>
              <div className="footer-botton-container">
                <Button
                  className="request-campus-demo-btn"
                  onClick={() => setIsPopupOpen(true)}
                >
                  Request Campus Demo
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="footer-content-container" id="desktop-view-element">
          <div className="footer-content-top-section">
            <div className="footer-medsy-logo-container">
              <Image
                alt="alt"
                src={"/assests/svg/medsyWhiteLogo.svg"}
                width={166}
                height={130}
              />
              <div className="medical-education-text">
                Medical Education Made Easy
              </div>
            </div>
            <div className="address-follow-us-data-container">
              <div className="address-data-container">
                <div className="footer-header-text">Address</div>
                <div className="footer-data-text">
                  <p>
                    No.11 Platinum Tower,
                    <br /> Old Trunk Road, Pallavaram,
                    <br /> Chennai - 600 043.
                    <br /> India
                  </p>
                </div>
              </div>
              <div className="follow-us-data-container">
                <div className="footer-header-text">Follow Us</div>
                <div className="follow-us-icons-container">
                  {footerFollowImages.map((images, key) => (
                    <Link href={getRedirectUrl(key)} key={key}>
                      <div className="footer-follow-us-icon-wrapper">
                        <Image
                          alt="alt"
                          src={`${images}`}
                          width={25}
                          height={25}
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <div className="contact-data-container">
              <div className="footer-header-text">Contact </div>
              <div className="single-contact-icon-data-wrapper">
                <Image
                  alt="alt"
                  src={"/assests/svg/footerCallIcon.svg"}
                  width={14}
                  height={14}
                />
                <Link
                  className="footer-data-text"
                  href="https://wa.me/917824025188"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  +91 782 402 5188
                </Link>
                {/* <div className="footer-data-text">+91 782 402 5188</div> */}
              </div>
              <div className="single-contact-icon-data-wrapper">
                <Image
                  alt="alt"
                  src={"/assests/svg/footerMailIcon.svg"}
                  width={16}
                  height={13}
                />
                <a
                  href="mailto:info@medsy.ai"
                  // href="mailto:mailto:info@medsy.ai?subject=Subject&body=message%20goes%20here"
                  target="_blank"
                  className="footer-data-text"
                >
                  info@medsy.ai
                </a>
              </div>
            </div>
            <div className="quick-link-container">
              <div className="footer-header-text">Quick Links</div>
              <div className="footer-data-text">
                <Link className="footer-data-text" href={"/aboutus"}>
                  {" "}
                  About Us
                </Link>
                <br />{" "}
                <Link className="footer-data-text" href={"/blog"}>
                  Blog
                </Link>
                <br />{" "}
                <Link
                  className="footer-data-text"
                  href={"/terms-and-conditions"}
                >
                  Terms and Conditions
                </Link>
                <br />{" "}
                <Link className="footer-data-text" href={"/privacy-policy"}>
                  Privacy Policy
                </Link>
                <br />
                <Link className="footer-data-text" href={"/cancelpolicy"}>
                  Cancellation Policy
                </Link>
                <br />
                <Link className="footer-data-text" href={"/refundpolicy"}>
                  {" "}
                  Refund Policy
                </Link>
                <br />
                <Link className="footer-data-text" href={"/our-team"}>
                  {" "}
                  Our Team
                </Link>
              </div>
              <div className="medsy-rights-text">
                © 2026 Medsy.ai. All rights reserved.
              </div>
            </div>
          </div>
          <div className="footer-content-bottom-section">
            <Link href={"https://www.bluesiliconinfotech.com/"}>
              <div className="footer-bottom-section-text">
                Medsy.Ai | A product of Blue Silicon Infotech Pvt Ltd
              </div>
            </Link>
          </div>
        </div>

        <div className="mobile-view-footer-content" id="mobile-view-element">
          <div className="mobile-footer-logo-wrapper">
            <Image
              alt="alt"
              src={"/assests/svg/medsyWhiteLogo.svg"}
              width={166}
              height={130}
            />
            <div className="medical-education-text">
              Medical Education Made Easy
            </div>
          </div>
          <div className="mobile-footer-other-content-wrapper">
            <div className="address-data-container">
              <div className="footer-header-text">Address</div>
              <div className="footer-data-text">
                <p>
                  No.11 Platinum Tower,
                  <br /> Old Trunk Road, Pallavaram, <br />
                  Chennai - 600 043.
                  <br /> India
                </p>
              </div>
            </div>
            <div className="quick-link-container">
              <div className="footer-header-text">Quick Links</div>
              <div className="footer-data-text">
                <Link className="footer-data-text" href={"/aboutus"}>
                  About Us
                </Link>
                <br />{" "}
                <Link className="footer-data-text" href={"/blog"}>
                  Blog
                </Link>
                <br />{" "}
                <Link
                  className="footer-data-text"
                  href={"/terms-and-conditions"}
                >
                  Terms and Conditions
                </Link>
                <br />{" "}
                <Link className="footer-data-text" href={"/privacy-policy"}>
                  Privacy Policy
                </Link>
                <br />
                <Link className="footer-data-text" href={"/cancelpolicy"}>
                  Cancellation Policy
                </Link>
                <br />
                <Link className="footer-data-text" href={"/refundpolicy"}>
                  Refund Policy
                </Link>
                <br />
                <Link className="footer-data-text" href={"/our-team"}>
                  Our Team
                </Link>
              </div>
            </div>
            <div className="contact-data-container">
              <div className="footer-header-text">Contact </div>
              <div className="single-contact-icon-data-wrapper">
                <Image
                  alt="alt"
                  src={"/assests/svg/footerCallIcon.svg"}
                  width={14}
                  height={14}
                />
                <Link
                  className="footer-data-text"
                  href="https://wa.me/917824025188"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  +91 782 402 5188
                </Link>
                {/* <div className="footer-data-text">+91 782 402 5188</div> */}
              </div>
              {/* <div className="single-contact-icon-data-wrapper">
              <Image
                alt="alt"
                src={"/assests/svg/footerMailIcon.svg"}
                width={16}
                height={13}
              />
              <div className="footer-data-text">info@medsy.ai</div>
            </div> */}
              <div className="single-contact-icon-data-wrapper">
                <Image
                  alt="alt"
                  src={"/assests/svg/footerMailIcon.svg"}
                  width={16}
                  height={13}
                />
                <a
                  href="mailto:info@medsy.ai"
                  target="_blank"
                  className="footer-data-text"
                >
                  info@medsy.ai
                </a>
              </div>
            </div>
            <div className="follow-us-data-container">
              <div className="footer-header-text">Follow Us</div>
              <div className="follow-us-icons-container">
                {footerFollowImages.map((images, key) => (
                  <Link href={getRedirectUrl(key)} key={key}>
                    <div className="footer-follow-us-icon-wrapper">
                      <Image
                        alt="alt"
                        src={`${images}`}
                        width={25}
                        height={25}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
            <div className="medsy-rights-text">
              © 2026 Medsy.ai. All rights reserved.
            </div>
          </div>
          <div className="footer-content-bottom-section">
            <Link href={"https://www.bluesiliconinfotech.com/"}>
              <div className="footer-bottom-section-text">
                Medsy.Ai | A product of Blue Silicon Infotech Pvt Ltd
              </div>
            </Link>
          </div>
        </div>

        {isPopupOpen && (
          <RequestDemoPopup
            open={isPopupOpen}
            onClose={() => setIsPopupOpen(false)}
          />
        )}
      </div>
    </div>
  ) : null;
};

export default CommonFooter;

"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/header.scss";
import { usePathname } from "next/navigation";
import getBreadCrumpsDataApi from "../helper/apicalls/components/breadcrumps";
import Cookies from "js-cookie";

const Breadcrumps = dynamic(() => import("./breadcrumps"), { ssr: false });
const MobHeader = dynamic(() => import("./mobHeader"), { ssr: false });

const MobNavbarDrawer = dynamic(() => import("./mobNavbarDrawer"), { ssr: false });

const Header = () => {
  const [tabletMenuOpen, setTabletMenuOpen] = useState(false);
  const pathname = usePathname();
  const [breadcrumpdata, setbreadcrumpdata] = useState([]);
  const pathnames = pathname.split("/").filter((val) => val != "");
  const cookieCourse = Cookies?.get("course");
  // const courseId = localStorage?.getItem('course');
  const cookieToken = Cookies?.get("token");
  const courseKey = pathnames[2]
    ? pathnames[2]
    : cookieCourse
      ? cookieCourse
      : null;

  const getBreadCrumpsData = async (course, token) => {
    try {
      if (course?.length > 0) {
        const res = await getBreadCrumpsDataApi(course, token);
        const data = await res.json();
        setbreadcrumpdata(data && data);
      }
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    if (pathname.includes("/learn")) {
      if (pathnames[2] !== courseKey) {
        getBreadCrumpsData(pathnames[2], cookieToken);
      } else {
        getBreadCrumpsData(courseKey, cookieToken);
      }
    }
  }, [courseKey, pathnames[2]]);

  return pathname.includes("signUp") ||
    pathname.includes("/forgot-password") ||
    pathname.includes("/reset-password") ||
    pathname.includes("terms-and-conditions") ||
    pathname.includes("privacy-policy") ||
    pathname.includes("signIn") ||
    pathname.includes("/cancelpolicy") ||
    pathname.includes("/refundpolicy") ||
    pathname.includes("/our-team") ||
    pathname.includes("/aboutus") ||
    pathname.includes("/coursehome") ||
    pathname.includes("/blog") ||
    pathname.includes("/coursedetails") ||
    pathname.includes("/MBBSStudents") ||
    pathname.includes("/institutions") ||
    pathname.includes("/universities") ||
    pathname.includes("/login") ||
    pathname.includes("/yearwise") ||
    pathname == "/" ? null : (
    <>
      <div className="header-container">
        <button className="subject-tablet-menu" type="button" aria-label="Open main navigation" aria-expanded={tabletMenuOpen} onClick={() => setTabletMenuOpen(true)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <div className="breadcrumps-container w-100">
          <Breadcrumps breadcrumpdata={breadcrumpdata} />
        </div>
      </div>
      {tabletMenuOpen && <MobNavbarDrawer open={tabletMenuOpen} onClose={() => setTabletMenuOpen(false)} setburgerState={setTabletMenuOpen} />}
      <MobHeader />
    </>
  );
};

export default Header;

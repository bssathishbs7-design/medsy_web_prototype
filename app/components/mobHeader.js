"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import MedsyLogo from "../../public/assests/svg/logoIcon.svg";
import MedsyLogoName from "../../public/assests/svg/logoName.svg";
import SearchIcon from "../../public/assests/svg/searchIcon.svg";
import BreadIcon from "../../public/assests/svg/breadIcon.svg";
import CloseIcon from "../../public/assests/svg/crossIcon.svg";
import gotoSearchIcon from "../../public/assests/svg/gotoSearchIcon.svg";
import gotoSearchIconDark from "../../public/assests/svgDark/gotoSearchIconDark.svg";

import "../styles/scss/components/mobHeader.scss";

const MobNavbarDrawer = dynamic(() => import("./mobNavbarDrawer"), {
  ssr: false,
});
const useTheme = dynamic(
  () => import("./themeContent").then((mod) => mod.useTheme),
  { ssr: false }
);

import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import getLearnSearchedData from "../helper/apicalls/common/searchLearn";
import Cookies from "js-cookie";

const MobHeader = () => {
  const [burgerState, setburgerState] = useState(false);
  const [isShowSearchInput, setIsShowSearchInput] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchedData, setSearchedData] = useState([]);
  const [debouncedSearch, setDebouncedSearch] = useState(searchText);
  const [currentNames, setcurrentNames] = useState([]);
  const searchElemetRef = useRef(null);
  const institution = localStorage.getItem("institution");

  const token = Cookies.get("token");
  const course = Cookies.get("course");
  const { theme } = useTheme();
  const router = useRouter();
  const path = usePathname();
  const elementRef = useRef(null);

  const handleOpenNavbar = (e) => {
    e.preventDefault();
    setTimeout(() => {
      setburgerState(!burgerState);
    }, 200);
  };

  useEffect(() => {
    localStorage.setItem("setOpen", burgerState);
  }, [burgerState]);

  const handleOnClose = () => {
    setburgerState(false);
  };

  useEffect(() => {
    localStorage.setItem("currentnames", JSON.stringify(currentNames));
  }, [currentNames]);

  const checkMobHeaderDisplay = () => {
    const header = elementRef.current;
    if (header) {
      const displayStyle = getComputedStyle(header).display;
      if (displayStyle === "none") {
        setburgerState(false);
      }
    }
  };

  const handleOpenSearch = () => {
    setIsShowSearchInput((prev) => !prev);
  };

  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchText);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchText]);

  useEffect(() => {
    if (debouncedSearch) {
      getSearchedData(debouncedSearch);
    }
  }, [debouncedSearch]);

  const getSearchedData = async (query) => {
    try {
      if (searchText) {
        const res = await getLearnSearchedData(course, query, token);
        const data = await res.json();
        setSearchedData(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    checkMobHeaderDisplay();
    const handleResize = () => {
      checkMobHeaderDisplay();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchElemetRef.current &&
        !searchElemetRef.current.contains(event.target)
      ) {
        setIsShowSearchInput(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSearchGoto = (path) => {
    setIsShowSearchInput(false);
    setSearchedData([]);
    setSearchText("");
    router.push(`/${institution}/learn${path}`);
  };

  return (
    <div className="mob-header-main-container">
      <div ref={elementRef} className="mob-header d-flex-jb w-100">
        <div className="mob-header-logo-container">
          <Image src={MedsyLogo} alt="logo" width={32} height={29} />
          {!isShowSearchInput && (
            <Image src={MedsyLogoName} alt="logo-name" width={72} height={29} />
          )}
        </div>

        {isShowSearchInput && (
          <div className="mob-search-input-container" ref={searchElemetRef}>
            <div className="search-input-wrapper">
              <input
                type="text"
                placeholder="Search"
                value={searchText}
                onChange={handleSearchChange}
              />
              <Image
                src={CloseIcon}
                alt="close"
                width={32}
                height={29}
                className="close-search-btn"
                onClick={handleOpenSearch}
              />
            </div>

            {searchText && (
              <div className="search-dropdown">
                {searchedData?.length > 0 ? (
                  searchedData.map((item, index) => (
                    <div
                      className="search-item d-flex justify-between"
                      key={index}
                      onClick={() => handleSearchGoto(item?.path)}>
                      <div>
                        <div className="search-title">{item?.name}</div>
                        <div className="search-subtitle">
                          {item?.child_name}
                        </div>
                      </div>
                      <Image
                        src={
                          theme === "dark" ? gotoSearchIconDark : gotoSearchIcon
                        }
                        alt="go"
                        width={16}
                        height={16}
                      />
                    </div>
                  ))
                ) : (
                  <div className="search-item no-data">No data found</div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mob-header-icons-container d-flex-al gap-16">
          {!isShowSearchInput && (
            <Image
              src={SearchIcon}
              alt="search"
              width={32}
              height={29}
              onClick={handleOpenSearch}
            />
          )}

          {path?.includes("/blog") ? (
            <div className="go-to-app-btn">
              <button
                className="cursor-ptr"
                onClick={() => router.push("/signIn")}>
                Go to App
              </button>
            </div>
          ) : (
            <Image
              src={BreadIcon}
              alt="menu"
              width={29}
              height={29}
              onClick={handleOpenNavbar}
            />
          )}
        </div>
      </div>

      <MobNavbarDrawer
        open={burgerState}
        onClose={handleOnClose}
        setburgerState={setburgerState}
      />
    </div>
  );
};

export default MobHeader;

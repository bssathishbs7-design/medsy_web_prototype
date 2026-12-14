"use client";
import "../styles/scss/components/blogPageHeader.scss";
import Button from "@mui/material/Button";
import { Icons } from "../helper/common/allIconsData";
import Image from "next/image";

const BlogHeader = ({ handleClick, buttonValue }) => {

  const icons = Icons();
  return (
    <div className="blog-header-main-wrapper blog-filter-container d-flex">
      <div className="blog-header-buttons-wrapper d-flex gap-8">
        <Button
          className={`${
            buttonValue === "blog"
              ? "header-button1 common-btn-styles"
              : "header-unselected-btn1"
          }`}
          onClick={() => handleClick("blog")}>
          Blog
        </Button>
        <Button
          className={`${
            buttonValue === "announcements"
              ? "header-button2 common-btn-styles"
              : "header-unselected-btn2"
          }`}
          onClick={() => handleClick("announcements")}>
          Announcements
        </Button>
        <Button
          className={`${
            buttonValue === "article"
              ? "header-button3 common-btn-styles"
              : "header-unselected-btn3"
          }`}
          onClick={() => handleClick("article")}>
          News & Articles
        </Button>
        <span
          className={`blog-home-tab-indicator ${`blog-tab-indicator-${buttonValue}`}`}
        />
      </div>
      <div className="blog-para-wrapper d-flex-al w-100">
        <p className="blog-para">Blog</p>
      </div>
      <div className="filter-btn-wrapper gap-8 d-flex-js d-flex-al">
        <Image alt="" src={icons[0].filterIcon} height={16} width={16} />
        <p className="sort-para">Sort</p>
      </div>
    </div>
  );
};
export default BlogHeader;

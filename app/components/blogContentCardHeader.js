"use client";
import Image from "next/image";
import dynamic from "next/dynamic";
import React, { useState } from "react";
import "../styles/scss/components/blogContentCardHeader.scss";
import { useRouter } from "next/navigation";
// const BlogHeader = dynamic(()=>import("./blogPageHeader"));

const BlogContentHeader = () => {
  const router = useRouter();
  const [buttonValue, setButonValue] = useState("blog");
  const handleBackClick = () => {
    router.push(`/blog`);
  };
  const handleClick = (index) => {
    setButonValue(index);
  };
  return (
    <div className="blog-content-header-main-wrapper d-flex w-100">
      <div className="back-to-blog-btn d-flex gap-8" onClick={handleBackClick}>
        <Image alt="" src="/assests/svg/backIcon.svg" height={12} width={12} />
        <p className="back-btn-para">Back to blogs home</p>
      </div>
      <div className="blog-para-wrapper d-flex-al w-100">
        <p className="blog-para">Blog</p>
      </div>
      <div className="share-btn d-flex gap-8 cursor-ptr">
        <p className="back-btn-para">Share</p>
        <Image
          alt="alt"
          src="/assests/svg/blogShareIcon.svg"
          height={16}
          width={16}
        />
      </div>
    </div>
    // <BlogHeader handleClick={handleClick} buttonValue={buttonValue} />
  );
};
export default BlogContentHeader;

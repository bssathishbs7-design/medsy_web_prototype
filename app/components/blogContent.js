"use client";
import dynamic from "next/dynamic";
import React, { useState, useEffect } from "react";
import "../styles/scss/components/blogContent.scss";
import { useRouter } from "next/navigation";
import Button from "@mui/material/Button";
import { getBlogs } from "../helper/apicalls/blog";
const Loader = dynamic(()=>import("../loading"),{ssr:false});
const ToolTipAndLink = dynamic(()=>import("../components/toolTipAndLink"),{ssr:false});
const BlogHeader = dynamic(()=>import("../components/blogPageHeader"),{ssr:false}) ;

const BlogContent = () => {
  const router = useRouter();
  const handleReadMoreClick = (id) => {
    router.push(`/blog/${id}`);
  };
  const [buttonValue, setButonValue] = useState("blog");
  const [blog, setBlog] = useState();
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = (index) => {
    setButonValue(index);
  };

  const getBlogsData = async () => {
    try {
      const blogres = await getBlogs(buttonValue, null);
      const response = await blogres.json();
      setBlog(response);
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    getBlogsData();
  }, [buttonValue]);
  return (
    <>
      <div className="d-flex-col">
        <div className="blog-page-header-wrapper d-flex gap-8">
          <BlogHeader handleClick={handleClick} buttonValue={buttonValue} />
        </div>
        <div className="blog-content-main-container d-flex-col d-flex-js d-flex-al">
          <div className="blog-header-buttons-wrapper-card d-flex gap-8">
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
          <div className="first-blog-card-wrapper d-flex gap-16 w-100">
            {blog?.length > 0 && blog[0] ? (
              <div
                className="img-container img1-container cursor-ptr"
                style={{
                  backgroundImage: `linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, #FFFFFF 100%), url(${blog[0]?.blog_image_url})`,
                }}
                onClick={() => handleReadMoreClick(blog[0]?.id)}>
                <div className="blog-img-name-container d-flex-col w-100">
                  {/* <p className='title-para'>
                <ToolTipAndLink value={blog[0]?.blog_title} />
              </p> */}
                  <ToolTipAndLink value={blog[0]?.blog_title} />
                  {/* <div className='announcement-container'>
                <p>{blog[0]?.blog_description}</p>
              </div> */}
                  <p className="date-para">{blog[0]?.created_at}</p>
                </div>
              </div>
            ) : null}
            <div className=" second-blog-card-wrapper d-flex-col gap-8 w-100">
              {blog?.length >= 2 && blog[1] ? (
                <div
                  className="img2-container img-container cursor-ptr"
                  style={{
                    backgroundImage: `linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, #FFFFFF 100%), url(${blog[1]?.blog_image_url})`,
                  }}
                  onClick={() => handleReadMoreClick(blog[1]?.id)}>
                  <div className="blog-img-name2-container d-flex-col w-100">
                    {/* <p className='title-para'>
                  <ToolTipAndLink value={blog[1]?.blog_title} />
                </p> */}
                    <ToolTipAndLink value={blog[1]?.blog_title} />
                    <p className="date-para">{blog[1]?.created_at}</p>
                  </div>
                </div>
              ) : null}
              {blog?.length >= 3 && blog[2] ? (
                <div
                  className="img2-container img-container cursor-ptr"
                  style={{
                    backgroundImage: `linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, #FFFFFF 100%), url(${blog[2]?.blog_image_url})`,
                  }}
                  onClick={() => handleReadMoreClick(blog[2]?.id)}>
                  <div className="blog-img-name2-container d-flex-col w-100">
                    {/* <p className='title-para'>
                  <ToolTipAndLink value={blog[2]?.blog_title} />
                </p> */}
                    <ToolTipAndLink value={blog[2]?.blog_title} />
                    <p className="date-para">{blog[2]?.created_at}</p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
          {blog &&
            blog?.length > 3 &&
            blog?.map((item, index) => {
              return (
                <div key={index} className=" blog-card-wrapper d-flex gap-16">
                  <div className="blog-card-top-section mobile-view-section">
                    <ToolTipAndLink value={item?.blog_title} />
                    <p className="date-para">{item?.created_at}</p>
                  </div>
                  <div
                    className="card-img img-container"
                    style={{
                      backgroundImage: `url(${item?.blog_image_url})`,
                    }}></div>
                  <div className="blog-card-title d-flex-col">
                    <div className="blog-card-top-section descktop-view-section">
                      <ToolTipAndLink value={item?.blog_title} />
                      <p className="date-para">{item?.created_at}</p>
                    </div>

                    <p className="blog-content-para">{item?.description}</p>
                    <div className="read-more-btn-wrapper">
                      <div
                        className="read-more-btn d-flex gap-8 cursor-ptr"
                        onClick={() => handleReadMoreClick(item.id)}>
                        <p className="read-more-para">Read More</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
      {isLoading && <Loader />}
    </>
  );
};
export default BlogContent;

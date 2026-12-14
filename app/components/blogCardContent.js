"use client";
import React, { useEffect, useState } from "react";
import "../styles/scss/components/blogCardContent.scss";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import Image from "next/image";
import { getBlogs, getRelatedBlogs } from "../helper/apicalls/blog";

const BlogCardContent = () => {
  const params = useParams();
  const router = useRouter();
  const id = params.slug;
  const [data, setData] = useState();
  const [related, setRelated] = useState();
  const getOneBlog = async () => {
    try {
      if (id !== null) {
        const selectedData = await getBlogs(null, id);
        const response = await selectedData.json();
        setData(response[0]);
      }
    } catch (error) {
      return error;
    }
  };

  const getReletedBlog = async () => {
    try {
      if (id !== null) {
        const selectedData = await getRelatedBlogs(id);
        const response = await selectedData.json();
        setRelated(response[0].related_blogs);
      }
    } catch (error) {
      return error;
    }
  };
  useEffect(() => {
    getOneBlog();
    getReletedBlog();
  }, [id]);
  const handleBackClick = () => {
    router.push(`/blog`);
  };
  return (
    <div className="blog-card-content-main-container">
      <div className="blog-content-header-text-container">
        <div className="blog-content-header-text">
          {/* Beat Exam Stress During <br className="desktop-view-line-break" />{" "}
          NEET PG Preparation */}
          {data?.description}
        </div>
        <div className="blog-published-text">Published :{data?.created_at}</div>
      </div>
      <div className="blog-card-content-main-wrapper d-flex d-flex-js gap-16 w-100">
        <div
          className="back-to-blog-btn-card  d-flex-js gap-8"
          onClick={handleBackClick}>
          <Image
            alt=""
            src="/assests/svg/backIcon.svg"
            height={12}
            width={12}
          />
          <p className="back-btn-para">Back to blogs home</p>
        </div>
        <div className="blog-card-content d-flex-col gap-16">
          <div className="card-image img-container ">
            <img src={data?.blog_image_url} alt="" />
          </div>
          {/* <div className="blog-content-details-wrapper d-flex-col gap-16">
            <div className="title-para">
              <ToolTipAndLink value={data?.blog_title} />
            </div>
            <p className="date-para">{data?.created_at}</p>
            <div
              dangerouslySetInnerHTML={{
                __html: data?.blog_description,
              }}></div>
          </div> */}
        </div>
        <div className="blog-card-related-blog-main-wrapper d-flex-col">
          <div className="related-blogs-para-wrapper">
            <p className="related-para">Related Blogs</p>
          </div>
          <div className="related-para-cards-main-wrapper d-flex-col gap-8">
            {related?.map((item, index) => {
              return (
                <div
                  key={index}
                  className="related-para-cards d-flex w-100 gap-8 cursor-ptr"
                  onClick={() => router.push(`/blog/${item?.id}`)}>
                  <div
                    className="related-img img-container"
                    style={{
                      backgroundImage: `url(${item?.blog_image_url})`,
                    }}></div>
                  <div className="blog-right-card-content">
                    <p className="related-para">{item?.description} </p>
                    <p className="blog-created-date">{item?.created_at}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="blog-content-details-wrapper d-flex-col gap-16">
        {/* <div className="title-para">
          <ToolTipAndLink value={data?.blog_title} />
        </div> */}
        {/* <p className="date-para">{data?.created_at}</p> */}
        <div
          dangerouslySetInnerHTML={{
            __html: data?.blog_description,
          }}></div>
      </div>
    </div>
  );
};
export default BlogCardContent;

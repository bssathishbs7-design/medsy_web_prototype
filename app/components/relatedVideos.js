"use client";
import React, { useState, useRef } from "react";
import "../styles/scss/components/relatedVideos.scss";
import arrowUpIcon from "../../public/assests/svg/arrowUpIcon.svg";
import arrowDownIcon from "../../public/assests/svg/arrowDownIcon.svg";
import Image from "next/image";
import VideoPlayerPopUp from "./videoPlayerPopUp";
import verifiedIcon from "../../public/assests/svg/verfiiedIcon.svg";
import videoIcon from "../../public/assests/svg/videoIcon.svg";
import playIcon from "../../public/assests/svg/playIcon.svg";

const RelatedVideos = ({ relatedVideosData = [], fullScreenRef }) => {
  const [visibleVideos, setVisibleVideos] = useState(5);
  const [showAll, setShowAll] = useState(false);
  const [openVideo, setOpenVideo] = useState(false);
  const [clickedData, setClickedData] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);

  const loadMoreVideos = () => {
    setVisibleVideos(relatedVideosData?.length);
    setShowAll(true);
  };

  const showLessVideos = () => {
    setVisibleVideos(5);
    setShowAll(false);
  };

  const handleVideoClick = (video) => {
    setClickedData({
      src: `https://www.youtube.com/embed/${video?.id}`,
      url: `https://www.youtube.com${video?.url_suffix}`,
      title: video?.title,
      channel: video?.channel,
      views: video?.views,
      duration: video?.duration,
      published: video?.publish_time,
    });
    setOpenVideo(true);
  };

  const formatViews = (viewsString) => {
    return viewsString?.replace(" views", "") || "";
  };

  return (
    <div className="related-videos-main">
      <div className="related-videos-container">
        <h3 className="related-videos-title">Related Videos</h3>

        {relatedVideosData?.length === 0 || relatedVideosData == undefined ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Image src={videoIcon} alt="No videos" width={64} height={64} />
            </div>
            <h4 className="empty-title">No Videos Available</h4>
            <p className="empty-message">
              We couldn't find any related videos at the moment.
            </p>
          </div>
        ) : (
          <>
            <div className="videos-list">
              {relatedVideosData
                ?.slice(0, visibleVideos)
                .map((video, index) => (
                  <div
                    key={index}
                    className="video-card"
                    onClick={() => handleVideoClick(video)}
                    onMouseEnter={() => setHoveredCard(index)}
                    onMouseLeave={() => setHoveredCard(null)}
                  >
                    <div className="thumbnail-container">
                      <img
                        src={video?.thumbnails[0]}
                        alt={video?.title}
                        className="thumbnail"
                        loading="lazy"
                      />
                      {hoveredCard === index && (
                        <div className="play-overlay">
                          <Image
                            src={playIcon}
                            alt="Play video"
                            width={40}
                            height={40}
                          />
                        </div>
                      )}
                      <div className="duration-badge">{video?.duration}</div>
                    </div>
                    <div className="video-info">
                      <h4 className="video-title">{video?.title}</h4>
                      <div className="video-meta">
                        <div className="channel-container">
                          <span className="channel-name">{video?.channel}</span>
                          <span className="verified-icon">
                            <Image
                              src={verifiedIcon}
                              alt="Verified"
                              width={14}
                              height={14}
                            />
                          </span>
                        </div>
                        <div className="stats-container">
                          <span className="views">
                            {formatViews(video?.views)}
                          </span>
                          <span className="time-ago">
                            {video?.publish_time}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
            {!showAll && relatedVideosData.length > 5 && (
              <button className="load-more-btn" onClick={loadMoreVideos}>
                Load More Videos
                <Image src={arrowDownIcon} alt="down" height={16} width={16} />
              </button>
            )}
            {showAll && (
              <button className="load-more-btn" onClick={showLessVideos}>
                Show Less
                <Image src={arrowUpIcon} alt="up" height={16} width={16} />
              </button>
            )}
          </>
        )}
      </div>
      {clickedData && (
        <VideoPlayerPopUp
          openVideo={openVideo}
          setopenVideo={setOpenVideo}
          clickedData={clickedData}
          fullScreenRef={fullScreenRef}
        />
      )}
    </div>
  );
};

export default RelatedVideos;

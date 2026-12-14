import React from "react";
import "../styles/scss/components/amazingFact.scss";
import Image from "next/image";
import BulbIcon from "../../public/assests/svg/bulbIcon.svg";

const AmazingFact = ({ content }) => {
  return (
    <div className={`fact-main-container d-flex-col gap-8 `}>
      <div className="fact-main-title w-100 d-flex-al gap-8">
        <Image src={BulbIcon} alt="" width={24} height={24} />
        {content?.content?.title
          ? content?.content?.title
          : content?.title
          ? content?.title
          : "Amazing Fact"}
      </div>
      <div className="fact-container d-flex gap-8">
        <span>
          {content?.content?.content
            ? content?.content?.content
            : content?.content}
        </span>
      </div>
    </div>
  );
};

export default AmazingFact;

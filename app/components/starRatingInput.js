"use client";

// import dynamic from "next/dynamic";
import "../styles/scss/app.scss";

import {Rating} from "react-simple-star-rating";


const StarRatingInput = ({ rating }) => {
  return (
    <div className="start-rating-input-wrapper">
      <Rating
        onPointerEnter={null}
        initialValue={rating}
        readonly={true}
        size={15}
      />
    </div>
  );
};

export default StarRatingInput;

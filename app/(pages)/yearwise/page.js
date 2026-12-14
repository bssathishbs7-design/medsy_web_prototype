import React from "react";
import "../../styles/scss/yearwise.scss";
import dynamic from "next/dynamic";
const Yearselect = dynamic(()=>import("../../components/yearselect"));

const yearselect = () => {
    return (
        <div className="blog-page-main-wrapper">
            <div className="blog-page-main-content-wrapper d-flex-js d-flex-al gap-16 w-100">
                <Yearselect/>
            </div>
        </div>
    )
}
export default yearselect;
"use client";
import Image from "next/image";
import { Icons } from "../helper/common/allIconsData";
import "../styles/scss/components/switchStyleHeader.scss";
import gridActiveIcon from "../../public/assests/svg/gridActiveIcon.svg";
import listActiveIcon from "../../public/assests/svg/listActiveIcon.svg";
import { useRouter } from "next/navigation";

const SwitchStyleHeader = ({
  setIsGrid,
  isGrid,
  topic,
  setOpen,
  saved,
  selectedType,
}) => {
  const router = useRouter();
  const institution = localStorage.getItem("institution");
  const handleClick = (type) => {
    if (type) {
      router.push(`?type=${type}`);
    } else {
      router.push(`/${institution}/saved`);
    }
  };
  const icons = Icons();

  return (
    <div className="switch-style-header">
      <div className="mobile-header d-flex-al d-flex-jb">
        <div className="header-text">{topic}</div>
        <div className="option-btn-div">
          <button className="opt-btn" onClick={() => setOpen(true)}>
            Options
          </button>
        </div>
      </div>
      <div className="saved-header d-flex-al">
        {saved ? (
          <>
            <div className="title-btn ">
              <button
                value={""}
                onClick={() => handleClick("")}
                className={` cursor-ptr ${
                  selectedType === "" ? "active" : null
                }`}>
                All saved
              </button>
            </div>
            <div className="title-btn ">
              <button
                value={"RevisedLater"}
                onClick={() => handleClick("RevisedLater")}
                className={` cursor-ptr ${
                  selectedType === "RevisedLater" ? "active" : null
                }`}>
                Revise Later
              </button>
            </div>
            <div className="title-btn ">
              <button
                value={"Important"}
                onClick={() => handleClick("Important")}
                className={` cursor-ptr ${
                  selectedType === "Important" ? "active" : null
                }`}>
                Important
              </button>
            </div>
            <div className="title-btn ">
              <button
                value={"Reference"}
                onClick={() => handleClick("Reference")}
                className={` cursor-ptr ${
                  selectedType === "Reference" ? "active" : null
                }`}>
                Reference
              </button>
            </div>
            <div className="title-btn ">
              <button
                value={"Snapshot"}
                onClick={() => handleClick("Snapshot")}
                className={` cursor-ptr ${
                  selectedType === "Snapshot" ? "active" : null
                }`}>
                Snapshot
              </button>
            </div>
          </>
        ) : null}
      </div>

      <div className="second-header1 d-flex">
        <div className="second-header-container1 d-flex gap-16">
          <div className="grid-list-view-container1">
            <div
              className={isGrid ? "grid-icon-clicked1" : "grid1"}
              onClick={() => setIsGrid(true)}>
              <Image
                src={isGrid ? gridActiveIcon : icons[0].gridIcon}
                width={16}
                height={16}
                alt="grid"
              />
            </div>
            <div
              className={isGrid == false ? "list-icon-clicked1" : "list-icon1"}
              onClick={() => setIsGrid(false)}>
              <Image
                src={isGrid ? icons[0].listIcon : listActiveIcon}
                width={16}
                height={16}
                alt=""
              />
            </div>
          </div>
          {/* <div className='second-header-button-container1 cursor-ptr'>
            <Image src={icons[0].filterIcon} width={16} height={16} alt='' />
            <span>Show all</span>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default SwitchStyleHeader;

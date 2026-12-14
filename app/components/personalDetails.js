"use client";

import dynamic from "next/dynamic";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";

import defualtUser from "../../public/assests/svg/defualtUserIcon.svg";
import "../styles/scss/components/personalDetails.scss";
import saveActiveIcon from "../../public/assests/svg/saveIconSelected.svg";
import uplaodIcon from "../../public/assests/svg/uploadIcon.svg";
import uplaodIconDark from "../../public/assests/svgDark/uploadIconDark.svg";
import EditIcon from "../../public/assests/svg/editIcon.svg";
import EditIconDark from "../../public/assests/svgDark/editIconDark.svg";
import closeIcon from "../../public/assests/svg/crossIcon.svg";
import closeIconDark from "../../public/assests/svgDark/crossIconDark.svg";
import OnTimeLoader from "../../public/assests/gif/ontimeLoader.gif";

import { updateUserDetails } from "../helper/apicalls/profile";
import Cookies from "js-cookie";
import { uploadFileToS3 } from "../helper/apicalls/common/uploadImage";

const Loader = dynamic(() => import("../loading"), { ssr: false });
const ToolTipAndLink = dynamic(() => import("./toolTipAndLink"), {
  ssr: false,
});
const useTheme = dynamic(
  () => import("./themeContent").then((mod) => mod.useTheme),
  { ssr: false }
);

const PersonalDetails = ({ userData, handleRefresh }) => {
  const hiddenFileInput = useRef(null);
  const initialValues = {
    profile: "",
    name: "",
    email: "",
    number: "",
    institution: "",
    location: "",
    file_name: "",
  };
  const [details, setDetails] = useState(initialValues);
  const [detailsCheck, setDetailsCheck] = useState(initialValues);
  // const [defualt, setDefualt] = useState('');
  const [edit, setEdit] = useState(false);
  const [nameError, setNameError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isProfileUpload, setIsProfileUpload] = useState(false);
  const [changed, setChanged] = useState(false);
  const token = Cookies.get("token");
  const { theme, toggleTheme } = useTheme();
  const [initialProfile, setInitialProfile] = useState(initialValues);
  const [imageError, setImageError] = useState("");
  const maxSize = 5 * 1024 * 1024;

  // const handleChange = async (e) => {
  //   e.preventDefault();
  //   const { name, value, type, files } = e.target;

  //   if (name === "name") {
  //     const hasLetter = /^[A-Za-z ]+$/.test(value);
  //     if (!hasLetter || value.trim() === "" || value.trim().length < 3) {
  //       setNameError("Required !");
  //     } else {
  //       setNameError("");
  //     }
  //   }

  //   if (type === "file" && files && files[0]) {
  //     const file = files[0];
  //     setIsProfileUpload(true);

  //     if (file.size > maxSize) {
  //       setImageError("Profile picture must be less than 5 MB");
  //     } else {
  //       setImageError("");
  //     }

  //     try {
  //       const s3Url = await uploadFileToS3(file);
  //       setDetails((prevDetails) => ({
  //         ...prevDetails,
  //         [name]: s3Url,
  //         file_name: file.name,
  //       }));

  //       isEditMode && setIsDataChanged(true);
  //     } catch (error) {
  //       console.log(error);
  //     }
  //   } else {
  //     if (name === "profile") {
  //       if (value) {
  //         setDetails((prevDetails) => ({
  //           ...prevDetails,
  //           [name]: value,
  //         }));
  //       }
  //     } else {
  //       setDetails((prevDetails) => ({
  //         ...prevDetails,
  //         [name]: value,
  //       }));
  //     }
  //   }
  //   setIsProfileUpload(false);
  // };

  const handleChange = async (e) => {
    e.preventDefault();
    const { name, value, type, files } = e.target;

    if (name === "name") {
      const filteredValue = value.replace(/[^A-Za-z ]/g, "");

      if (filteredValue[0] !== " " && filteredValue.length <= 25) {
        setDetails((prevDetails) => ({
          ...prevDetails,
          [name]: filteredValue,
        }));
      }

      if (filteredValue.trim() === "" || filteredValue.trim().length < 3) {
        setNameError("Required !");
      } else {
        setNameError("");
      }

      return;
    }

    if (type === "file" && files && files[0]) {
      const file = files[0];
      setIsProfileUpload(true);

      if (file.size > maxSize) {
        setImageError("Profile picture must be less than 5 MB");
      } else {
        setImageError("");
      }

      try {
        const s3Url = await uploadFileToS3(file);
        setDetails((prevDetails) => ({
          ...prevDetails,
          [name]: s3Url,
          file_name: file.name,
        }));

        isEditMode && setIsDataChanged(true);
      } catch (error) {
        console.log(error);
      }

      setIsProfileUpload(false);
      return;
    }

    if (name === "profile") {
      if (value) {
        setDetails((prevDetails) => ({
          ...prevDetails,
          [name]: value,
        }));
      }
    } else {
      if (name === "institution" && value.length <= 50) {
        setDetails((prevDetails) => ({
          ...prevDetails,
          [name]: value,
        }));
      } else if (name === "location" && value.length <= 50) {
        setDetails((prevDetails) => ({
          ...prevDetails,
          [name]: value,
        }));
      } else if (name !== "institution" && name !== "location") {
        setDetails((prevDetails) => ({
          ...prevDetails,
          [name]: value,
        }));
      }
    }

    setIsProfileUpload(false);
  };

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    hiddenFileInput.current.click();
  };

  const handleSubmitDetails = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsLoading(true);
    try {
      if (!nameError && changed && !imageError) {
        const userdata = {
          username: details.name,
          institution: details.institution,
          location: details.location,
          profile: details?.profile,
        };
        const res = await updateUserDetails(token, userdata);
        handleRefresh();
        return res;
      } else {
        if (nameError) {
          setNameError("Required !");
        }
      }
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };
  const handleClickEdit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setEdit((prev) => !prev);
    if (edit) {
      setDetails((prev) => ({
        ...prev,
        profile: initialProfile.profile,
        file_name: "",
        name: initialProfile.name,
        institution: initialProfile.institution,
        location: initialProfile.location,
      }));
      setNameError("");
      setImageError("");
    }
  };

  useEffect(() => {
    if (userData) {
      const initialValue = {
        profile: userData?.user?.profile || "",
        name: userData?.user?.username || "",
        email:
          userData?.Linked_login[0]?.email ||
          userData?.Linked_login[1]?.email ||
          "",
        number:
          userData?.Linked_login[0]?.phone_no ||
          userData?.Linked_login[1]?.phone_no ||
          "",
        institution: userData?.user?.institution || "",
        location: userData?.user?.location || "",
      };
      setDetails(initialValue);
      setInitialProfile(initialValue);
      setDetailsCheck(initialValue);
    }
  }, []);

  const handleRemoveProfile = (e) => {
    e.preventDefault();
    setDetails((prev) => ({
      ...prev,
      profile: "",
      file_name: "",
    }));
    setImageError("");
  };

  useEffect(() => {
    if (JSON.stringify(details) !== JSON.stringify(detailsCheck)) {
      setChanged(true);
    } else {
      setChanged(false);
    }
  }, [details]);

  return isLoading ? (
    <Loader />
  ) : (
    <div className="personal-detail-container d-flex-col">
      <div className="edit-container w-100 d-flex gap-8">
        <button
          className="edit-btn d-flex-al gap-8 cursor-ptr"
          onClick={(e) => handleClickEdit(e)}>
          {edit ? (
            <Image
              src={theme === "dark" ? closeIconDark : closeIcon}
              alt="alt"
              width={16}
              height={16}
            />
          ) : (
            <Image
              src={theme === "dark" ? EditIconDark : EditIcon}
              alt="alt"
              width={16}
              height={16}
            />
          )}
          {edit ? "Close" : "Edit"}
        </button>
      </div>
      <div className="user-details-form d-flex-col">
        <form
          className="details-form d-flex-col"
          onSubmit={handleSubmitDetails}>
          <div className="input-control-file d-flex-al gap-16">
            {details?.profile ? (
              <Image
                src={details?.profile}
                alt="user"
                width={48}
                height={48}
                style={{ borderRadius: "50%" }}
              />
            ) : (
              <Image src={defualtUser} alt="user" width={48} height={48} />
            )}
            {edit && (
              <>
                <label className="profile" htmlFor="profile">
                  <button
                    className="file-upload d-flex-al gap-8 cursor-ptr"
                    onClick={(e) => handleClick(e)}>
                    <Image
                      src={theme === "dark" ? uplaodIconDark : uplaodIcon}
                      alt="upload"
                      width={16}
                      height={16}
                    />
                    {isProfileUpload ? (
                      <Image
                        src={OnTimeLoader}
                        alt="alt"
                        width={32}
                        height={32}
                        className="cursor-ptr"
                      />
                    ) : (
                      <ToolTipAndLink
                        value={
                          details?.file_name ? details?.file_name : "Upload"
                        }
                      />
                    )}
                  </button>
                  {details.profile && (
                    <button
                      className="remove-profile-btn"
                      onClick={(e) => handleRemoveProfile(e)}>
                      Remove
                    </button>
                  )}
                </label>
                <input
                  type="file"
                  name="profile"
                  // value={details.profile}

                  onChange={handleChange}
                  ref={hiddenFileInput}
                  accept="image/*"
                  disabled={edit ? false : true}
                />
              </>
            )}
          </div>
          {imageError && <p className="error-value-text">{imageError}</p>}
          <div
            className={`input-control d-flex-col`}
            style={{ marginBottom: nameError ? "8px" : null }}>
            <label htmlFor="name">Name</label>
            <input
              type="text"
              name="name"
              value={details.name}
              onInput={handleChange}
              placeholder="Your Name"
              disabled={edit ? false : true}
              style={{
                border: nameError ? "1px solid var(--deleteButtonText)" : null,
              }}
            />
            <p className="error-value">{nameError}</p>
          </div>
          <div className="input-control d-flex-col">
            <label htmlFor="email">Email</label>
            <input
              type="text"
              name="email"
              value={details.email}
              onChange={handleChange}
              placeholder={
                edit && !details.email
                  ? "Link Your Email in Account & Preferences"
                  : "Your Email"
              }
              disabled
            />
          </div>
          <div className="input-control d-flex-col">
            <label htmlFor="number">Number</label>
            <input
              type="text"
              name="number"
              value={details.number}
              onChange={handleChange}
              placeholder={
                edit && !details.number
                  ? "Link Your Number in Account & Preferences"
                  : "Your Number"
              }
              disabled
            />
          </div>
          <div className="input-control d-flex-col">
            <label htmlFor="institution">Institution</label>
            <input
              type="text"
              name="institution"
              value={details.institution}
              onChange={handleChange}
              placeholder="Your Institution"
              disabled={edit ? false : true}
            />
          </div>
          <div className="input-control d-flex-col">
            <label htmlFor="location">Location</label>
            <input
              type="text"
              name="location"
              value={details.location}
              onChange={handleChange}
              placeholder="Your Location"
              disabled={edit ? false : true}
            />
          </div>
          {edit && changed && !nameError && !imageError ? (
            <div className="input-control d-flex-col">
              <button
                className="submit-details d-flex-al gap-8 cursor-ptr"
                type="submit">
                <Image
                  src={saveActiveIcon}
                  alt="saveActive"
                  height={16}
                  width={16}
                />
                Save
              </button>
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
};

export default PersonalDetails;

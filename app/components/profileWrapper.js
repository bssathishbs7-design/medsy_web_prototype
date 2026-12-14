"use client";

import dynamic from "next/dynamic";
import React, { useState, useEffect, useRef, useCallback } from "react";
import "../styles/scss/components/profileWrapper.scss";
import { getUserDetails } from "../helper/apicalls/profile";
import Cookies from "js-cookie";

// Dynamic imports for components and loader
const PersonalDetails = dynamic(() => import("../components/personalDetails"), { ssr: false });
const AcademicInformation = dynamic(() => import("../components/academicInformation"), { ssr: false });
const AccountPreference = dynamic(() => import("../components/accountPreference"), { ssr: false });
const BillingSubscription = dynamic(() => import("../components/billingSubscription"), { ssr: false });
const Loader = dynamic(() => import("../loading"), { ssr: false });

// import Image from "next/image";
// import signOutIcon from "../../public/assests/svg/signOutIcon.svg";
// import ConfirmSignOutPopup from "../components/confirmSignOutPopup";

const ProfileWrapper = () => {
  const [option, setOption] = useState("Personal Details");
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState(null);
  const [refresh, setRefresh] = useState(false);
  const token = Cookies.get("token") ||
    (typeof window !== "undefined" ? localStorage.getItem("token") : null);
  const profileRequest = useRef(0);
  const [open, setOpen] = useState(false);

  const handleSelectOption = (e) => {
    e.preventDefault();
    setOption(e.target.value);
  };
  const getUserInformation = useCallback(async () => {
    const requestId = ++profileRequest.current;
    const currentToken = () => Cookies.get("token") || localStorage.getItem("token");
    const isCurrent = () => requestId === profileRequest.current && currentToken() === token;
    if (!token || currentToken() !== token) {
      setUserData(null);
      setIsLoading(false);
      return;
    }
    setUserData(null);
    setIsLoading(true);
    try {
      const response = await getUserDetails(token);
      if (!isCurrent() || !response.ok) return;
      const res = await response.json();
      if (isCurrent()) setUserData(res[0]);
    } catch (error) {
      return error;
    } finally {
      if (isCurrent()) setIsLoading(false);
    }
  }, [token]);
  const handleRefresh = () => {
    setRefresh((prev) => !prev);
  };

  useEffect(() => {
    getUserInformation();
    return () => {
      profileRequest.current += 1;
    };
  }, [refresh, getUserInformation]);

  return (
    <div className="profile-wrapper d-flex-col">
      <div className="user-options-selector d-flex-jb">
        <div className="d-flex gap-8">
          <div className="option-item">
            <button
              className={`user-option cursor-ptr ${
                option === "Personal Details" ? "active" : null
              }`}
              value={"Personal Details"}
              onClick={handleSelectOption}
            >
              Personal Details
            </button>
          </div>
          <div className="option-item ">
            <button
              className={`user-option cursor-ptr ${
                option === "Academic Information" ? "active" : null
              }`}
              value={"Academic Information"}
              onClick={handleSelectOption}
            >
              Academic Information
            </button>
          </div>
          <div className="option-item ">
            <button
              className={`user-option cursor-ptr ${
                option === "Account & Preferences" ? "active" : null
              }`}
              value={"Account & Preferences"}
              onClick={handleSelectOption}
            >
              Account & Preferences
            </button>
          </div>
          <div className="option-item ">
            <button
              className={`user-option cursor-ptr ${
                option === "Billing & Subscriptions" ? "active" : null
              }`}
              value={"Billing & Subscriptions"}
              onClick={handleSelectOption}
            >
              Billing & Subscriptions
            </button>
          </div>
        </div>
        {/* <div className='sign-out-div'>
          <button
            className='sign-out d-flex-al gap-8 cursor-ptr'
            onClick={(e) => {
              e.preventDefault();
              setOpen(true);
            }}
          >
            <Image src={signOutIcon} alt='alt' width={16} height={16} />
            Sign out
          </button>
        </div> */}
      </div>
      {/* <ConfirmSignOutPopup open={open} setOpen={setOpen} /> */}
      {isLoading ? (
        <Loader />
      ) : (
        <div className="profile-component d-flex-col">
          {option === "Personal Details" ? (
            <PersonalDetails
              userData={userData}
              handleRefresh={handleRefresh}
            />
          ) : option === "Academic Information" ? (
            <AcademicInformation
              userData={userData}
              handleRefresh={handleRefresh}
            />
          ) : option === "Account & Preferences" ? (
            <AccountPreference
              userData={userData}
              handleRefresh={handleRefresh}
              getUserInformation={getUserInformation}
            />
          ) : option === "Billing & Subscriptions" ? (
            <BillingSubscription
              userData={userData}
              handleRefresh={handleRefresh}
            />
          ) : null}
        </div>
      )}
    </div>
  );
};

export default ProfileWrapper;

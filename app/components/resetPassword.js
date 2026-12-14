"use client";

import React, { useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import "../styles/scss/signIn.scss";
import MedsyLoginIcon from "../../public/assests/svg/medsyLogin.svg";
import MobileMedsyIcon from "../../public/assests/svg/mobileMedsyIcon.svg";
import { forgotPasswordChange } from "../helper/apicalls/signUp";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

const Loader = dynamic(() => import("../loading"), { ssr: false });

const ResetPasswordPage = () => {
  const router = useRouter();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const phone =
    typeof window !== "undefined" ? localStorage.getItem("forgot_phone") : null;

  const email =
    typeof window !== "undefined" ? localStorage.getItem("forgot_email") : null;

  const country_code =
    typeof window !== "undefined"
      ? localStorage.getItem("forgot_country_code") || "+91"
      : "+91";

  const handleResetPassword = async (e) => {
    e.preventDefault();

    setError("");

    if (!newPassword || !confirmPassword) {
      setError("Please fill all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setIsLoading(true);

      const payload = phone
        ? {
            phone: phone,
            country_code: country_code,
            newPassword: newPassword,
          }
        : {
            email: email,
            newPassword: newPassword,
          };

      const res = await forgotPasswordChange(payload);
      const data = await res.json();

      if (data?.message) {
        setSuccessMsg("Password reset successfully!");

        setTimeout(() => {
          router.push("/signIn");
        }, 1500);
      } else {
        setError(data?.message || "Something went wrong");
      }
    } catch (err) {
      setError("Server error. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="header-medsy-icon">
        <div className="medsy-icon">
          <Image src={MedsyLoginIcon} alt="medsy" />
        </div>
      </div>

      <div className="sign-in-main-page">
        <div className="sig-in-container">
          <div className="mobile-sign-in d-flex-col">
            <div className="mobile-medsy-icon">
              <Image src={MobileMedsyIcon} alt="medsy mobile" />
            </div>

            <span className="sign-in-text-header">Reset Password</span>

            <div className="sign-in-text">
              <span>Create a new password for your account</span>
            </div>

            <form className="form-control d-flex-col">
              {/* New Password */}
              <div className="input-sections">
                {/* <p className="label-text">New Password</p> */}

                <div className="password-input-wrapper">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    className="number-input"
                    placeholder="Enter new password"
                    onChange={(e) => {
                      const value = e.target.value;
                      setNewPassword(value);

                      if (confirmPassword && value !== confirmPassword) {
                        setPasswordError("Passwords do not match");
                      } else {
                        setPasswordError("");
                      }
                    }}
                  />

                  <span
                    className="password-toggle"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? <VisibilityOff /> : <Visibility />}
                  </span>
                </div>
              </div>
              {/* Confirm Password */}
              <div className="input-sections">
                {/* <p className="label-text">Confirm Password</p> */}

                <div className="password-input-wrapper">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    className="number-input"
                    placeholder="Confirm password"
                    onChange={(e) => {
                      const value = e.target.value;
                      setConfirmPassword(value);

                      if (newPassword !== value) {
                        setPasswordError("Passwords do not match");
                      } else {
                        setPasswordError("");
                      }
                    }}
                  />

                  <span
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </span>
                </div>
              </div>
              {/* Error */}
              {passwordError && <p className="error-text">{passwordError}</p>}
              {successMsg && <div className="otp-success">{successMsg}</div>}
              <div className="sign-in-btn-container">
                <button
                  onClick={handleResetPassword}
                  className={`sign-in-btn cursor-ptr ${
                    newPassword &&
                    confirmPassword &&
                    newPassword === confirmPassword
                      ? "active"
                      : ""
                  }`}
                  disabled={
                    !newPassword ||
                    !confirmPassword ||
                    newPassword !== confirmPassword
                  }
                >
                  Reset Password
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {isLoading && <Loader />}
    </>
  );
};

export default ResetPasswordPage;

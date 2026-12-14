"use client";
import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/addedAccountsDetailsPopup.scss";
import Image from "next/image";
import { useTheme } from "./themeContent";
const Modal = dynamic(() => import("@mui/material/Modal"), { ssr: false });
const Loader = dynamic(() => import("../loading"), { ssr: false });
const PhoneInput = dynamic(() => import("react-phone-number-input"), {
  ssr: false,
});
const MuiOtpInput = dynamic(
  async () => {
    const mod = await import("mui-one-time-password-input");
    return mod.MuiOtpInput;
  },
  { ssr: false },
);
import { ToastContainer, toast } from "react-toastify";
import "react-phone-number-input/style.css";
import "react-toastify/dist/ReactToastify.css";
import {
  isValidPhoneNumber,
  isPossiblePhoneNumber,
  parsePhoneNumber,
  getCountryCallingCode,
} from "react-phone-number-input";
import {
  linkAnotherAccountApi,
  linkWhatsappSendOTP,
  linkWhatsappVerifyOTP,
} from "../helper/apicalls/profile";
import { Icons } from "../helper/common/allIconsData";
import Cookies from "js-cookie";
import CountryPicker from "../common/countryPicker";
import { resendOtp, signUpResendOtp } from "../helper/apicalls/signUp";
import metadata from "libphonenumber-js/metadata.min.json";
import { getExampleNumber } from "libphonenumber-js";
import { changePasswordApi } from "../helper/apicalls/profile";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

const AddedAcountsDetails = ({
  open,
  setOpen,
  itemValue,
  handleRefresh,
  setShowUnlinkPopup,
  showUnlinkPopup,
  handleUnlinkAccount,
  unlinkAccount,
  setShowDeletePopup,
  showDeletePopup,
  handleDeleteAccount,
  setDashboardLinkMandatory,
  dashboardLinkMandatory,
  showChangePasswordPopup,
  setShowChangePasswordPopup,
  userEmail,
}) => {
  const [value, setValue] = useState("");
  const { theme, toggleTheme } = useTheme();
  const [error, setError] = useState("");
  const [number, setNumber] = useState("");
  const [isOTPSent, setISOTPSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(59);
  const [OTPError, setOTPError] = useState(false);
  const token = Cookies.get("token");
  const [successMsg, setSuccessMsg] = useState(false);
  const icons = Icons();
  const [isLoading, setIsLoading] = useState(false);
  const [countryCode, setCountryCode] = useState("");
  const [formattedPhoneNum, setFormattedPhoneNum] = useState("");
  const [isuserExistMsg, setIsUserExistMsg] = useState("");
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmError, setConfirmError] = useState("");

  const [response, setResponse] = useState({
    status: false,
    message: "",
    display: false,
  });
  const otpRef = useRef(null);

  const valid =
    !!error && (!value || value.length === 0 || !number || number.length === 0);

  const validOtp = otp?.length > 3;

  const handleChange = (e) => {
    let value;
    if (e) {
      value = e.target.value;
    } else {
      value = "";
    }

    if (!value) {
      setError("Required!");
    } else {
      if (itemValue === "google") {
        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/.test(value)) {
          setError("Please enter a valid email address.");
        } else {
          setError("");
        }
      } else if (
        itemValue === "linkedin" ||
        itemValue === "instagram" ||
        itemValue === "x"
      ) {
        // if (value.length < 3) {
        //   setError("Please enter a valid account name.");
        // } else {
        //   setError("");
        // }
        if (!/^[^\s]{3,}$/.test(value.trim())) {
          setError("Please enter a valid account name.");
        } else {
          setError("");
        }
      }
    }

    setValue(value);
  };

  const spilitingCountryCode = (value) => {
    const phoneNumber = parsePhoneNumber(value);
    const code = getCountryCallingCode(phoneNumber?.country);
    const countrycode = value?.slice(0, code?.length + 1);
    const num = value?.slice(code?.length + 1, value?.length);
    setFormattedPhoneNum(num);
    setCountryCode(countrycode);
  };

  const handlePhoneChange = (value) => {
    setIsUserExistMsg("");
    if (!value) {
      setError("Required!");
    } else if (!isPossiblePhoneNumber(value)) {
      setError("Invalid phone number!");
    } else if (!isValidPhoneNumber(value)) {
      setError("Invalid phone number!");
    } else {
      setError("");
      spilitingCountryCode(value);
    }
    setNumber(value);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (seconds > 0) {
        setSeconds(seconds - 1);
      }
      if (seconds === 0) {
        if (minutes === 0) {
          clearInterval(interval);
        } else {
          setSeconds(59);
          setMinutes(minutes - 1);
        }
      }
    }, 1000);
    return () => {
      clearInterval(interval);
    };
  }, [seconds]);

  const handleOTPChange = (newValue) => {
    setResponse({
      status: false,
      message: "",
      display: false,
    });
    setOtp(newValue);
  };

  const getNumericCountryCode = (country) => {
    if (!country?.dial_code) return "";
    return country.dial_code;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      if (!otp) {
        setOTPError(true);
      } else if (otp.length < 4) {
        setOTPError(true);
      } else {
        setOTPError(false);
        const data = {
          phone_no: number,
          otp: otp,
          country_code: getNumericCountryCode(selectedCountry),
          login_method: itemValue,
        };
        const otpres = await linkWhatsappVerifyOTP(token, data);
        if (otpres?.ok) {
          const res = await otpres.json();
          if (res?.message) {
            setSuccessMsg(true);
            setValue("");
            setDashboardLinkMandatory(false);
            setResponse({
              status: true,
              message: "OTP verified successfully!",
              display: true,
            });
          }
        } else {
          setResponse({
            status: false,
            message: errorResponse.message || "OTP verification failed",
            display: true,
          });
        }
      }
    } catch (error) {
      console.log(error);
      setResponse({
        status: false,
        message: "Invalid Otp Please try again",
        display: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const focusFirstInput = () => {
    setTimeout(() => {
      const inputs = otpRef.current?.querySelectorAll("input");
      if (inputs && inputs.length > 0) {
        inputs[0].focus();
        inputs[0].setSelectionRange(0, 0);
      }
    }, 100);
  };

  const handleChangePasswordSubmit = async () => {
    try {
      setIsLoading(true);

      const data = {
        email: userEmail,
        oldPassword: oldPassword,
        newPassword: newPassword,
      };

      const res = await changePasswordApi(token, data);

      const response = await res.json();

      if (res.ok) {
        toast.success(response?.message || "Password changed successfully!");

        setTimeout(() => {
          setShowChangePasswordPopup(false);
          setOldPassword("");
          setNewPassword("");
        }, 1200);
      } else {
        toast.error(response?.message || "Password change failed");
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmPassword = (value) => {
    setConfirmPassword(value);

    if (newPassword !== value) {
      setConfirmError("Passwords do not match");
    } else {
      setConfirmError("");
    }
  };

  useEffect(() => {
    focusFirstInput();
  }, []);

  const resendOTP = async (e) => {
    // e.preventDefault();
    // try {
    //   setIsLoading(true);
    //   const phoneNum = `${number}`;
    //   const phoneData = { phone: phoneNum, country_code: selectedCountry };
    //   const otpres = await resendOtp(phoneData);
    //   if (otpres.ok) {
    //     const res = await otpres.json();
    //     if (res.message) {
    //       setSeconds(59);
    //     }
    //   }
    //   setOtp("");
    //   setResponse({
    //     status: true,
    //     message: "OTP Resent Successfully",
    //     display: true,
    //   });
    // } catch (error) {
    //   console.log(error);
    // } finally {
    //   setIsLoading(false);
    // }

    try {
      if (!error && number && selectedCountry) {
        setIsLoading(true);
        const data = {
          phone_no: number,
          login_method: itemValue,
          country_code: getNumericCountryCode(selectedCountry),
        };
        const otp1 = await linkWhatsappSendOTP(token, data);
        if (otp1.ok) {
          const otpres = await otp1.json();
          if (otpres.message) {
            if (otpres?.remaining_seconds) {
              setISOTPSent(true);
              setSeconds(otpres?.remaining_seconds);
            } else {
              setISOTPSent(true);
              setSeconds(59);
            }
          } else {
            setIsUserExistMsg("Account already added!!");
          }
        }
      } else {
        if (!number || !isValidPhoneNumber(number) || error) {
          handlePhoneChange(number);
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkAccount = async (e) => {
    e.preventDefault();
    if (itemValue === "whatsapp") {
      try {
        if (!error && number && selectedCountry) {
          setIsLoading(true);
          const data = {
            phone_no: number,
            login_method: itemValue,
            country_code: getNumericCountryCode(selectedCountry),
          };
          const otp1 = await linkWhatsappSendOTP(token, data);
          if (otp1.ok) {
            const otpres = await otp1.json();
            if (otpres.message) {
              if (otpres?.remaining_seconds) {
                setISOTPSent(true);
                setSeconds(otpres?.remaining_seconds);
              } else {
                setISOTPSent(true);
                setSeconds(59);
              }
            } else {
              setIsUserExistMsg("Account already added!!");
            }
          }
        } else {
          if (!number || !isValidPhoneNumber(number) || error) {
            handlePhoneChange(number);
          }
        }
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    } else {
      if (!value) {
        setError("Required !");
      } else {
        try {
          setIsLoading(true);
          const data = { email: value, login_method: itemValue };
          const otpres = await linkAnotherAccountApi(token, data);
          if (otpres?.ok) {
            const res = await otpres.json();
            if (res?.message) {
              setSuccessMsg(true);
              setValue("");
            }
            if (res[0]?.alredy_linked === true) {
              toast.info("This account is Already linked");
            }
          }
        } catch (error) {
          console.log(error);
        } finally {
          setIsLoading(false);
        }
      }
    }
  };

  const handleclose = () => {
    if (showUnlinkPopup) {
      setShowUnlinkPopup(false);
    } else if (showDeletePopup) {
      setShowDeletePopup(false);
    } else if (showChangePasswordPopup) {
      setShowChangePasswordPopup(false);
    } else {
      setOpen(false);
      setError("");
      setISOTPSent(false);
      setNumber("");
      setOtp("");
      setSuccessMsg(false);
      handleRefresh();
    }
  };

  const validatePhoneNumber = (number, country) => {
    if (!country || !country.validation) return "";

    const {
      validFirstDigits,
      restrictedPrefixes,
      firstDigitError,
      minLength,
      maxLength,
    } = country.validation;

    if (number.length === 0) return "";

    if (number.length < minLength || number.length > maxLength) {
      return `Phone number must be ${minLength} digits`;
    }

    if (validFirstDigits && validFirstDigits.length > 0) {
      const firstDigit = number.charAt(0);
      if (!validFirstDigits.includes(firstDigit)) {
        return firstDigitError || "Invalid phone number format";
      }
    }

    if (restrictedPrefixes && restrictedPrefixes.length > 0) {
      for (const prefix of restrictedPrefixes) {
        if (number.startsWith(prefix)) {
          return "Phone number cannot start with restricted prefix";
        }
      }
    }

    return "";
  };

  const handleChangeValue = (e) => {
    let inputValue = e.target.value.replace(/\D/g, "");

    if (!selectedCountry) {
      setNumber(inputValue);
      return;
    }

    const { minLength, maxLength } = selectedCountry.validation;

    // 🔥 BLOCK typing after max length
    if (inputValue.length > maxLength) return;

    setNumber(inputValue);
    setIsUserExistMsg("");

    const validationError = validatePhoneNumber(inputValue, selectedCountry);

    setError(validationError);
  };

  const confirmationMessage = `Confirm Unlinking ${
    unlinkAccount === "whatsapp" ? "Mobile Number" : unlinkAccount
  } Account`;

  return (
    <div>
      <Modal
        keepMounted
        open={
          open || showUnlinkPopup || showDeletePopup || showChangePasswordPopup
        }
        onClose={!dashboardLinkMandatory && handleclose}
        style={{ backdropFilter: "blur(7px)", background: "transparent" }}
        className="accounts-details-main-wrapper d-flex-col gap-16"
      >
        {successMsg ? (
          <div className="accounts-details d-flex-col gap-16">
            <div
              className="cancel-btn d-flex-jb cursor-ptr"
              onClick={handleclose}
            >
              <Image
                src={icons[0].crossIcon}
                width={24}
                height={24}
                alt="alt"
              />
            </div>
            <h1 className="success-para">Account Added Successfully!!!</h1>
            <button className="sign-in-btn cursor-ptr" onClick={handleclose}>
              Ok
            </button>
          </div>
        ) : showChangePasswordPopup ? (
          <div className="accounts-details d-flex-col gap-16">
            <div
              className="cancel-btn d-flex-jb cursor-ptr"
              onClick={() => setShowChangePasswordPopup(false)}
            >
              <Image
                src={icons[0].crossIcon}
                width={24}
                height={24}
                alt="alt"
              />
            </div>

            <h2>Change Password</h2>

            <div className="input-sections-linked password-field">
              <input
                type={showOldPassword ? "text" : "password"}
                className="number-input"
                placeholder="Enter Old Password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
              />

              <span
                className="password-toggle"
                onClick={() => setShowOldPassword(!showOldPassword)}
              >
                {showOldPassword ? <VisibilityOff /> : <Visibility />}
              </span>
            </div>

            <div className="input-sections-linked password-field">
              <input
                type={showNewPassword ? "text" : "password"}
                className="number-input"
                placeholder="Enter New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />

              <span
                className="password-toggle"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <VisibilityOff /> : <Visibility />}
              </span>
            </div>

            <div className="input-sections-linked password-field">
              <input
                type={showConfirmPassword ? "text" : "password"}
                className="number-input"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => handleConfirmPassword(e.target.value)}
              />

              <span
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
              </span>

              {confirmError && <p className="error-text">{confirmError}</p>}
            </div>

            <button
              className={`sign-in-btn ${
                !oldPassword ||
                !newPassword ||
                !confirmPassword ||
                newPassword !== confirmPassword
                  ? "disabled"
                  : "cursor-ptr"
              }`}
              disabled={
                !oldPassword ||
                !newPassword ||
                !confirmPassword ||
                newPassword !== confirmPassword
              }
              onClick={handleChangePasswordSubmit}
            >
              Change Password
            </button>
          </div>
        ) : isOTPSent ? (
          <div className="accounts-details d-flex-col ">
            {!dashboardLinkMandatory && (
              <div
                className="cancel-btn d-flex-jb cursor-ptr"
                onClick={handleclose}
              >
                <Image
                  src={icons[0].crossIcon}
                  width={24}
                  height={24}
                  alt="alt"
                />
              </div>
            )}
            <div className="otp-box d-flex-col gap-16">
              <p className="verify-otp-text">Verify OTP</p>
              <MuiOtpInput
                value={otp}
                ref={otpRef}
                numInputs={4}
                onChange={(value) => {
                  const cleaned = value.replace(/\D/g, "");
                  if (cleaned.length <= value.length) {
                    handleOTPChange(cleaned);
                  }
                }}
                sx={{
                  display: "flex",
                  gap: "26px",
                  alignItems: "center",
                  marginBottom: "16px",
                  "& .MuiOutlinedInput-root": {
                    height: "79.5px !important",
                    width: "79.5px !important",
                    "& fieldset": {
                      border:
                        response.display && !response.status
                          ? "1px solid var(--errorBoxBorderColor)"
                          : "1px solid rgba(237, 237, 237, 1)",
                    },
                    "&:hover fieldset": {
                      borderColor: "1px solid rgba(237, 237, 237, 1)",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "1px solid #000000",
                      border: "1px solid #000000",
                    },
                    backgroundColor:
                      response.display && !response.status
                        ? "rgba(255, 247, 247, 1)"
                        : "transparent",
                    "& input": {
                      color:
                        response.display && !response.status
                          ? "var(--errorTextcColor)"
                          : "var(--labelTextColor)",
                    },
                  },
                  "@media (max-width:999px)": {
                    gap: "20px",
                    marginBottom: "27px",
                    "& .MuiOutlinedInput-root": {
                      height: "60px !important",
                      width: "60px !important",
                    },
                  },
                }}
                TextFieldsProps={{
                  inputProps: {
                    type: "tel",
                    inputMode: "numeric",
                    pattern: "[0-9]*",
                  },
                  onKeyDown: (e) => {
                    const allowedKeys = [
                      "Backspace",
                      "Delete",
                      "ArrowLeft",
                      "ArrowRight",
                      "Tab",
                    ];
                    if (
                      !/^[0-9]$/.test(e.key) &&
                      !allowedKeys.includes(e.key)
                    ) {
                      e.preventDefault();
                    }
                  },
                }}
              />
              <div className="otp-expire-wrapper d-flex">
                <p>
                  Resend OTP in:{" "}
                  <span style={{ fontWeight: 600 }}>
                    {minutes < 10 ? `0${minutes}` : minutes}:
                    {seconds < 10 ? `0${seconds}` : seconds}
                  </span>
                </p>
                <button
                  className="resend-btn"
                  disabled={seconds > 0 || minutes > 0}
                  style={{
                    color: seconds > 0 || minutes > 0 ? "ff5630" : "#00a575",
                  }}
                  onClick={resendOTP}
                >
                  Resend OTP
                </button>
              </div>
              {response.display &&
                (response?.status ? (
                  <div className="otp-success">{response.message}</div>
                ) : (
                  <div className="error-box">{response.message}</div>
                ))}{" "}
              <button
                className={
                  !validOtp
                    ? "submit-btn d-flex cursor-ptr disabled"
                    : "submit-btn d-flex cursor-ptr"
                }
                disabled={!validOtp}
                onClick={(e) => handleSubmit(e)}
              >
                Verify OTP
              </button>
            </div>
          </div>
        ) : showUnlinkPopup || showDeletePopup ? (
          <>
            {" "}
            <div className="accounts-details d-flex-col gap-16">
              <div
                className="cancel-btn d-flex-jb cursor-ptr"
                onClick={handleclose}
              >
                <Image
                  src={icons[0].crossIcon}
                  width={24}
                  height={24}
                  alt="alt"
                />
              </div>
              <h2>
                {showDeletePopup
                  ? "Are you sure you want to delete this account?"
                  : confirmationMessage}
              </h2>
              <div className="unlink-account-button d-flex">
                <button
                  className={"cancel-btn cursor-ptr"}
                  onClick={() => handleclose()}
                >
                  Cancel
                </button>
                <button
                  className={
                    showDeletePopup
                      ? "delete-btn cursor-ptr"
                      : "sign-in-btn cursor-ptr"
                  }
                  onClick={() => {
                    if (showUnlinkPopup) {
                      handleUnlinkAccount();
                    } else if (showDeletePopup) {
                      handleDeleteAccount();
                    }
                  }}
                >
                  {showUnlinkPopup ? "Unlink" : "Delete"}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="accounts-details d-flex-col gap-16">
            {!dashboardLinkMandatory && (
              <div
                className="cancel-btn d-flex-jb cursor-ptr"
                onClick={handleclose}
              >
                <Image
                  src={icons[0].crossIcon}
                  width={24}
                  height={24}
                  alt="alt"
                />
              </div>
            )}
            <h2>
              {itemValue === "whatsapp"
                ? "Enter Whatsapp Number"
                : itemValue === "google"
                  ? "Enter your email address"
                  : `Enter your ${itemValue} Account`}
            </h2>
            {itemValue === "whatsapp" ? (
              <div className="input-sections-linked">
                {/* <input
                  type="text"
                  value={number}
                  className="number-input"
                  placeholder="Enter Number"
                  maxLength="10"
                  style={{
                    border: error ? "1px solid var(--deleteButtonText)" : null,
                  }}
                  onInput={(e) => handlePhoneNumber(e)}
                /> */}
                {/* <PhoneInput
                  international
                  defaultCountry="IN"
                  countryCallingCodeEditable={false}
                  limitMaxLength={true}
                  value={number}
                  onChange={(value) => {
                    handlePhoneChange(value);
                  }}
                  className={`number-input custom-phone-input ${
                    error ? `error` : ``
                  }`}
                /> */}
                <CountryPicker
                  defaultCountryCode="+91"
                  placeholder="Enter Mobile Number"
                  onChangeInput={handleChangeValue}
                  onSelect={setSelectedCountry}
                  selectedValue={selectedCountry?.dial_code}
                  inputValue={number}
                  linked={true}
                />
                {isuserExistMsg && number.length > 5 ? (
                  <p className="error-text">{isuserExistMsg}</p>
                ) : number.length > 0 ? (
                  <p className="error-text">{error}</p>
                ) : null}
              </div>
            ) : (
              <div className="input-sections-linked">
                <input
                  type="text"
                  value={value}
                  className="number-input"
                  placeholder="Enter here..."
                  style={{
                    border: error ? "1px solid var(--deleteButtonText)" : null,
                  }}
                  onInput={(e) => handleChange(e)}
                />
                <p className="error-text">{error}</p>
              </div>
            )}
            <button
              className={`sign-in-btn ${valid ? "disabled" : "cursor-ptr"}`}
              onClick={(e) => handleLinkAccount(e)}
              disabled={valid}
            >
              Link
            </button>
          </div>
        )}
      </Modal>
      <ToastContainer />
      {isLoading && <Loader />}
    </div>
  );
};

export default AddedAcountsDetails;

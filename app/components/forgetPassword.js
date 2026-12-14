"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Cookies from "js-cookie";
import MedsyLoginIcon from "../../public/assests/svg/medsyLogin.svg";
import MobileMedsyIcon from "../../public/assests/svg/mobileMedsyIcon.svg";
const Otp = dynamic(() => import("../components/otpCommon"), { ssr: false });
const Loader = dynamic(() => import("../../app/loading"), { ssr: false });
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import {
  getForgetOtp,
  verifyForgetOtp,
  forgotPasswordChange,
} from "../helper/apicalls/signUp";

const CountryPicker = dynamic(() => import("../common/countryPicker"));
import { getOTP, googleSignIn } from "../helper/apicalls/signUp";
import { FacebookAuthProvider } from "firebase/auth";
import "../styles/scss/signIn.scss";
import "react-phone-number-input/style.css";
import COUNTRIES_DATA from "../../public/assests/json/countries.json";

const ForgetPasswordPage = ({ setSign, setOpen }) => {
  const [number, setNumber] = useState("");
  const [error, setError] = useState("");
  const [otpOpen, setOtpOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState({});
  const [userOtp, setUserOtp] = useState(null);
  const router = useRouter();
  const [ssoMethod, setSsoMethod] = useState("");
  const [isuserExistMsg, setIsUserExistMsg] = useState([
    { message: "", status: false, display: false },
  ]);
  const [seconds, setSeconds] = useState(59);
  const defaultCountry = COUNTRIES_DATA.find((c) => c.dial_code === "+91");
  const [selectedCountry, setSelectedCountry] = useState(defaultCountry);
  const [loginType, setLoginType] = useState("mobile");
  const [email, setEmail] = useState("");

  const facebookProvider = new FacebookAuthProvider();
  facebookProvider.addScope("email");
  facebookProvider.addScope("public_profile");
  const searchParams = useSearchParams();
  const test = searchParams.get("test");
  const path = usePathname();

  const handlePhoneChange = (value) => {
    if (!value) {
      setError("Required!");
      return;
    }
    if (!isValidPhoneNumber(value, selectedCountry)) {
      setError("Enter a valid phone number!");
      return;
    }
    setError("");
  };

  const getNumericCountryCode = (country) => {
    if (!country?.dial_code) return "";
    return country.dial_code;
  };

  const handleChangeValue = (e) => {
    let inputValue = e.target.value.replace(/\D/g, "");

    // ✅ Clear old messages
    setIsUserExistMsg([{ message: "", status: false, display: false }]);

    if (!selectedCountry) {
      setNumber(inputValue);
      return;
    }

    const { minLength, maxLength } = selectedCountry.validation;

    if (inputValue.length > maxLength) return;

    setNumber(inputValue);

    const validationError = validatePhoneNumber(inputValue, selectedCountry);
    setError(validationError);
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

    if (!number || number.length === 0) return "Required!";

    if (number.length < minLength || number.length > maxLength) {
      return `Phone number must be ${minLength} digits`;
    }

    if (validFirstDigits?.length) {
      const firstDigit = number.charAt(0);
      if (!validFirstDigits.includes(firstDigit)) {
        return firstDigitError || "Invalid phone number format";
      }
    }

    if (restrictedPrefixes?.length) {
      for (const prefix of restrictedPrefixes) {
        if (number.startsWith(prefix)) {
          return "Phone number cannot start with restricted prefix";
        }
      }
    }

    return "";
  };

  const redirectByRole = (userData) => {
    const role = userData.role;
    const institution = userData.institution?.[0] || "medsy";
    const safeInstitution = institution.replace(/^\/+/, "");

    if (role === "superadmin") {
      router.replace("/universities");
    } else {
      router.replace(`/${safeInstitution}/dashboard`);
    }
  };

  const checkUserExist = async (user1, userData) => {
    setIsLoading(true);
    try {
      const loginres = await googleSignIn(userData);
      if (loginres.ok) {
        const response = await loginres.json();
        if (response[0]?.token) {
          const token = response[0]?.token;
          const name = response[0]?.username;
          const course = response[0]?.course;
          const institution = response[0]?.institution[0] || "medsy";
          const university = response[0]?.university;
          const role = response[0]?.role;
          if (path.includes("/signUp")) {
            if (typeof window !== "undefined") {
              localStorage.setItem("token", token);
              localStorage.setItem("course", course);
              localStorage.setItem("name", JSON.stringify(name));
              localStorage.setItem("institution", institution);
              localStorage.setItem("role", role);
              if (role === "superadmin") {
                localStorage.setItem(
                  "universityArray",
                  JSON.stringify(university),
                );
                localStorage.setItem(
                  "institutionArray",
                  JSON.stringify(response[0]?.institution),
                );
                window.location.href = "/universities";
              }
            }
          } else {
            Cookies.set("token", token);
            Cookies.set("course", course);
            Cookies.set("name", JSON.stringify(name));
            localStorage.setItem("institution", institution);
            localStorage.setItem("role", role);
            if (role === "superadmin") {
              localStorage.setItem(
                "universityArray",
                JSON.stringify(university),
              );
              localStorage.setItem(
                "institutionArray",
                JSON.stringify(response[0]?.institution),
              );

              window.location.href = "/universities";
            }
          }
          if (!path.includes("/learn")) {
            redirectByRole(response[0]);
          } else {
            setOpen(false);
            window.location.reload();
          }
        } else if (response[0]?.create_new) {
          var date = new Date();
          date.setTime(date.getTime() + 30 * 1000);

          if (user1) {
            const getProviderValue = (u, key) =>
              u?.providerData?.[0]?.[key] || u?.[key] || "";

            Cookies.set("create_new", encodeURIComponent(user1), {
              expires: date,
            });

            Cookies.set(
              "user_data_name",
              getProviderValue(user, "displayName"),
              { expires: date },
            );

            Cookies.set("user_data_email", getProviderValue(user, "email"), {
              expires: date,
            });

            Cookies.set("user_data_photo", getProviderValue(user, "photoURL"), {
              expires: date,
            });

            Cookies.set("user_data_uid", user.uid, {
              expires: date,
            });
          }

          if (!path.includes("/learn")) {
            router.push("/signUp");
          } else {
            setSign(true);
          }
        }
      }
    } catch (error) {
      console.log(error);
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && ssoMethod) {
      const userData = {
        uid: user.uid,
        email: user.email || user?.providerData?.[0]?.email,
        login_method: ssoMethod,
      };

      checkUserExist(ssoMethod, userData);
    }
  }, [user, ssoMethod]);

  useEffect(() => {
    setNumber("");
    setError("");
    setIsUserExistMsg([{ message: "", status: false, display: false }]);
  }, [selectedCountry]);

  useEffect(() => {
    const handlePopState = () => {
      router.replace("/signIn");
    };
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const handleSendOtp = async (e) => {
    e.preventDefault();

    try {
      setIsLoading(true);

      let payload = {};

      if (loginType === "mobile") {
        payload = {
          phone: number,
          country_code: getNumericCountryCode(selectedCountry),
        };
      } else {
        payload = {
          email: email,
        };
      }

      const res = await getForgetOtp(payload);
      const data = await res.json();

      // ✅ FIX HERE
      if (data?.message) {
        setOtpOpen(true);
        setSeconds(data.remaining_seconds || 59);

        setIsUserExistMsg([
          { display: true, message: data.message, status: true },
        ]);
      } else {
        setIsUserExistMsg([
          {
            display: true,
            message:
              data.message ||
              "Please enter a valid registered Email or valid Phone Number",
            status: false,
          },
        ]);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="header-medsy-icon">
        <div className="medsy-icon">
          <Image alt="" src={MedsyLoginIcon} />
        </div>
      </div>
      <div className="sign-in-main-page">
        {otpOpen ? (
          <Otp
            sigup={false}
            number={number}
            email={email}
            loginType={loginType}
            countryCode={getNumericCountryCode(selectedCountry)}
            seconds={seconds}
            setSeconds={setSeconds}
            setOpen={setOpen}
          />
        ) : (
          <div className="sig-in-container ">
            <div className="mobile-sign-in d-flex-col">
              <div className="mobile-medsy-icon">
                <Image alt="" src={MobileMedsyIcon} />
              </div>
              <span className="sign-in-text-header">Forgot Password ?</span>
              <div className="sign-in-text">
                <span>Enter your email or phone number and we'll</span>
                <span> send you an OTP.</span>
              </div>

              <form className="form-control d-flex-col">
                {loginType === "mobile" ? (
                  <div className="input-sections">
                    <CountryPicker
                      defaultCountryCode={selectedCountry?.dial_code}
                      placeholder="Enter Mobile Number"
                      onChangeInput={handleChangeValue}
                      onSelect={setSelectedCountry}
                      selectedValue={selectedCountry}
                      inputValue={number}
                    />
                    <p className="error-text">{error}</p>
                  </div>
                ) : (
                  <div className="input-sections">
                    <input
                      type="email"
                      className="number-input"
                      placeholder="Enter Email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);

                        // ✅ Clear old messages
                        setIsUserExistMsg([
                          { message: "", status: false, display: false },
                        ]);
                      }}
                    />
                  </div>
                )}
                {isuserExistMsg[0].display &&
                  (isuserExistMsg[0]?.status ? (
                    <div className="otp-success">
                      {isuserExistMsg[0].message}
                    </div>
                  ) : (
                    <div className="error-box">{isuserExistMsg[0].message}</div>
                  ))}

                <div
                  className="sign-in-btn-container"
                  onClick={(e) => handleSendOtp(e)}
                >
                  <button
                    className={`sign-in-btn cursor-ptr ${
                      loginType === "mobile"
                        ? number && !error
                          ? "active"
                          : ""
                        : email
                          ? "active"
                          : ""
                    }`}
                    disabled={
                      loginType === "mobile" ? !(number && !error) : !email
                    }
                  >
                    <div className="sign-in-btn-text d-flex">
                      <span>Send</span>
                    </div>
                  </button>
                </div>
              </form>
              <div className="email-login-toggle-wrapper">
                <button
                  type="button"
                  className="email-login-toggle-btn"
                  onClick={() => {
                    setLoginType(loginType === "mobile" ? "email" : "mobile");

                    setNumber("");
                    setEmail("");
                    setError("");

                    // ✅ Clear messages
                    setIsUserExistMsg([
                      { message: "", status: false, display: false },
                    ]);
                  }}
                >
                  {loginType === "mobile"
                    ? "Use Email Instead"
                    : "Use Mobile Instead"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      {isLoading && <Loader />}
    </>
  );
};

export default ForgetPasswordPage;

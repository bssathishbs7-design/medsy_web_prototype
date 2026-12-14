"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Cookies from "js-cookie";
import GoogleIcon from "../../public/assests/svg/emailGoogleLogo.svg";
import MedsyLoginIcon from "../../public/assests/svg/medsyLogin.svg";
import facebookIcon from "../../public/assests/svg/facebookloginIcon.svg";
import MobileMedsyIcon from "../../public/assests/svg/mobileMedsyIcon.svg";
import WhatsappLogo from "../../public/assests/svg/whatappLogo.svg";
const Otp = dynamic(() => import("../components/otpCommon"), { ssr: false });
const Loader = dynamic(() => import("../../app/loading"), { ssr: false });
import PhoneInput, {
  isValidPhoneNumber,
  isPossiblePhoneNumber,
} from "react-phone-number-input";
import { getExampleNumber } from "libphonenumber-js";
import metadata from "libphonenumber-js/metadata.min.json";
const CountryPicker = dynamic(() => import("../common/countryPicker"));
import Tooltip from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";
import {
  getOTP,
  googleSignIn,
  linkedinSignIn,
} from "../helper/apicalls/signUp";
import { loginApi } from "../helper/apicalls/signUp";
import {
  getPrimaryInstitutionKey,
  persistPrimaryInstitution,
} from "../commonFunction/institutionRouting";
// import {
//   GoogleAuthProvider,
//   signInWithPopup,
//   GithubAuthProvider,
//   FacebookAuthProvider,
// } from "firebase/auth";
import {
  GoogleAuthProvider,
  GithubAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  fetchSignInMethodsForEmail,
  linkWithCredential,
} from "firebase/auth";
import { firebaseauth } from "../fireBaseConfig";
import "../styles/scss/signIn.scss";
import "react-phone-number-input/style.css";
import COUNTRIES_DATA from "../../public/assests/json/countries.json";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

const SignInPage = ({ setSign, setOpen }) => {
  const [number, setNumber] = useState("");
  const [error, setError] = useState("");
  const [otpOpen, setOtpOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const emailLoginInFlight = useRef(false);
  const [data, setData] = useState({});
  const [userOtp, setUserOtp] = useState(null);
  const router = useRouter();
  const [ssoMethod, setSsoMethod] = useState("");
  const [isuserExistMsg, setIsUserExistMsg] = useState([
    { message: "", status: false, display: false },
  ]);
  const institution =
    typeof window !== "undefined" ? localStorage.getItem("institution") : null;
  const [seconds, setSeconds] = useState(59);
  const defaultCountry = COUNTRIES_DATA.find((c) => c.dial_code === "+91");

  const [selectedCountry, setSelectedCountry] = useState(defaultCountry);
  const provider = new GoogleAuthProvider();
  const githubProvider = new GithubAuthProvider();
  const facebookProvider = new FacebookAuthProvider();
  facebookProvider.addScope("email");
  facebookProvider.addScope("public_profile");
  const searchParams = useSearchParams();
  const test = searchParams.get("test");
  const path = usePathname();

  const [showEmailLogin, setShowEmailLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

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

  const handlePhoneNumber = (e) => {
    let value;
    if (e) {
      value = e.target.value?.replace(/\D/g, "");
    } else {
      value = "";
    }
    if (!value) {
      setError("Required !");
    } else if (value.length > 10 || value.length !== 10) {
      setError("Number Should Contain Atleast 10 Digits !");
    } else if (value.length === 10) {
      setError("");
    } else {
      setError("");
    }
    setNumber(value);
  };

  const getNumericCountryCode = (country) => {
    if (!country?.dial_code) return "";
    return country.dial_code;
  };

  const handleChangeValue = (e) => {
    let inputValue = e.target.value.replace(/\D/g, "");

    if (!selectedCountry) {
      setNumber(inputValue);
      return;
    }

    const { minLength, maxLength } = selectedCountry.validation;

    // 🔥 Stop typing after max length
    if (inputValue.length > maxLength) return;

    setNumber(inputValue);
    setIsUserExistMsg([{ message: "", status: false, display: false }]);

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

  const handleSignIn = async (e) => {
    e.preventDefault();
    try {
      if (!error && number && selectedCountry) {
        setIsLoading(true);
        const user = { phone: number };
        setData(user);
        let phonedata;
        if (test && test === "true") {
          phonedata = {
            phone: number,
            country_code: getNumericCountryCode(selectedCountry),
            test: true,
          };
        } else {
          phonedata = {
            phone: number,
            country_code: getNumericCountryCode(selectedCountry),
          };
        }
        const otp1 = await getOTP(phonedata);
        const otp = await otp1.json();
        if (otp?.message || otp?.userexists === true) {
          setUserOtp(otp?.otp);
          setOtpOpen(true);
          setSeconds(otp.remaining_seconds || 59);
          setIsUserExistMsg([
            { display: true, message: "OTP Sent Successfully", status: true },
          ]);
        } else {
          setIsUserExistMsg([
            {
              display: true,
              message: "This mobile is not associated with any account.",
              status: false,
            },
          ]);
        }
      } else {
        if (!number || !isValidPhoneNumber(number) || error) {
          handlePhoneChange(number);
        }
      }
    } catch (error) {
      console.log(error);
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  const redirectByRole = (userData) => {
    const role = userData.role;
    const safeInstitution = getPrimaryInstitutionKey(userData.institution);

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
          const institution = response[0]?.institution;
          const university = response[0]?.university;
          const role = response[0]?.role;
          if (path.includes("/signUp")) {
            if (typeof window !== "undefined") {
              localStorage.setItem("token", token);
              localStorage.setItem("course", course);
              localStorage.setItem("name", JSON.stringify(name));
              persistPrimaryInstitution(institution);
              localStorage.setItem("role", role);
              if (role === "superadmin") {
                localStorage.setItem(
                  "universityArray",
                  JSON.stringify(university)
                );
                localStorage.setItem(
                  "institutionArray",
                  JSON.stringify(response[0]?.institution)
                );
                window.location.href = "/universities";
              }
            }
          } else {
            Cookies.set("token", token);
            Cookies.set("course", course);
            Cookies.set("name", JSON.stringify(name));
            persistPrimaryInstitution(institution);
            localStorage.setItem("role", role);
            if (role === "superadmin") {
              localStorage.setItem(
                "universityArray",
                JSON.stringify(university)
              );
              localStorage.setItem(
                "institutionArray",
                JSON.stringify(response[0]?.institution)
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
              { expires: date }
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

  // const handleGoogleSignIn = async (e, providerType) => {
  //   e.preventDefault();
  //   setIsLoading(true);
  //   try {
  //     const result = await signInWithPopup(firebaseauth, providerType);
  //     const user = result.user;
  //     setUser(user);
  //     if (providerType instanceof GoogleAuthProvider) {
  //       setSsoMethod("google");
  //     } else if (providerType instanceof GithubAuthProvider) {
  //       setSsoMethod("github");
  //     } else if (providerType instanceof FacebookAuthProvider) {
  //       setSsoMethod("facebook");
  //     }
  //   } catch (error) {
  //     console.log(error);
  //     return error;
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const handleGoogleSignIn = async (e, providerType) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await signInWithPopup(firebaseauth, providerType);
      const user = result.user;

      // 🔥 STORE SSO DATA AFTER LOGIN SUCCESS
      localStorage.setItem("sso_uid", user.uid);
      localStorage.setItem("sso_email", user.email || "");
      localStorage.setItem("sso_name", user.displayName || "");
      localStorage.setItem(
        "sso_method",
        providerType instanceof GoogleAuthProvider
          ? "google"
          : providerType instanceof FacebookAuthProvider
          ? "facebook"
          : "github"
      );

      setUser(user);

      if (providerType instanceof GoogleAuthProvider) {
        setSsoMethod("google");
      } else if (providerType instanceof FacebookAuthProvider) {
        setSsoMethod("facebook");
      } else if (providerType instanceof GithubAuthProvider) {
        setSsoMethod("github");
      }
    } catch (error) {
      if (error.code === "auth/account-exists-with-different-credential") {
        const email = error.customData?.email;
        const pendingCred = error.credential;

        const methods = await fetchSignInMethodsForEmail(firebaseauth, email);

        let existingProvider = null;
        if (methods.includes("google.com")) {
          existingProvider = new GoogleAuthProvider();
        } else if (methods.includes("facebook.com")) {
          existingProvider = new FacebookAuthProvider();
        } else if (methods.includes("github.com")) {
          existingProvider = new GithubAuthProvider();
        }

        const signedIn = await signInWithPopup(firebaseauth, existingProvider);
        await linkWithCredential(signedIn.user, pendingCred);

        localStorage.setItem("sso_uid", signedIn.user.uid);
        localStorage.setItem("sso_email", signedIn.user.email || "");
        localStorage.setItem("sso_name", signedIn.user.displayName || "");
        localStorage.setItem(
          "sso_method",
          existingProvider.providerId.replace(".com", "")
        );

        setUser(signedIn.user);
        setSsoMethod(existingProvider.providerId.replace(".com", ""));
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && ssoMethod) {
      const email =
        user.email ||
        user?.providerData?.[0]?.email ||
        `${user.uid}@facebook.com`;

      const userData = {
        uid: user.uid,
        email,
        login_method: ssoMethod,
      };

      checkUserExist(ssoMethod, userData);
    }
  }, [user, ssoMethod]);

  // useEffect(() => {
  //   const token = Cookies.get("token");
  //   if (token && !path.includes("/learn")) {
  //     setTimeout(() => {
  //       router.replace(`/${institution}/dashboard`);
  //     }, 0);
  //   }
  // }, [router.isReady]);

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

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    if (emailLoginInFlight.current || isLoading) return;

    setLoginError("");

    if (!email || !password) {
      setLoginError("Email and password are required");
      return;
    }

    emailLoginInFlight.current = true;
    try {
      setIsLoading(true);

      const payload = {
        email: email,
        password: password,
      };

      const res = await loginApi(payload);
      const data = await res.json();
      if (data?.token) {
        const institutionKey = getPrimaryInstitutionKey(data.institution);
        const institution = data?.institution || "medsy";
        const university = data?.university;
        const role = data?.role;
        localStorage.setItem("token", data.token);
        localStorage.setItem("course", data.course);
        localStorage.setItem("name", JSON.stringify(data.username));
        persistPrimaryInstitution(data.institution);
        localStorage.setItem("role", role);

        Cookies.set("token", data.token);
        Cookies.set("course", data.course);
        Cookies.set("name", JSON.stringify(data.username));

        if (role === "superadmin") {
          localStorage.setItem("universityArray", JSON.stringify(university));
          localStorage.setItem("institutionArray", JSON.stringify(institution));

          window.location.href = "/universities";
        }
        if (!path.includes("/learn")) {
          router.push(`/${institutionKey || "medsy"}/dashboard`);
        }
      } else {
        setLoginError(data?.message || "Invalid email or password");
      }
    } catch (error) {
      setLoginError("Something went wrong. Please try again.");
    } finally {
      emailLoginInFlight.current = false;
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
            userOtp={userOtp}
            number={number}
            countryCode={getNumericCountryCode(selectedCountry)}
            setOpen={setOpen}
            seconds={seconds}
            setSeconds={setSeconds}
          />
        ) : (
          <div className="sig-in-container ">
            <div className="mobile-sign-in d-flex-col">
              <div className="mobile-medsy-icon">
                <Image alt="" src={MobileMedsyIcon} />
                <div className="mobile-medsy-text">
                  <div>
                    Medical<span> Education</span>
                  </div>
                  <div>
                    Made<span> Easy</span>
                  </div>
                </div>
              </div>
              <span className="sign-in-text-header">Let’s get started</span>
              <div className="sign-in-text">
                <span>Enter your mobile number to Sign in to</span>
                <span> your Medsy account</span>
              </div>
              {!showEmailLogin && (
                <form className="form-control d-flex-col">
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
                  {isuserExistMsg[0].display &&
                    (isuserExistMsg[0]?.status ? (
                      <div className="otp-success">
                        {isuserExistMsg[0].message}
                      </div>
                    ) : (
                      <div className="error-box">
                        {isuserExistMsg[0].message}
                      </div>
                    ))}
                  <div
                    className="sign-in-btn-container"
                    onClick={(e) => handleSignIn(e)}>
                    <button
                      className={`sign-in-btn cursor-ptr ${
                        number && !error ? "active" : null
                      }`}
                      disabled={number && !error ? false : true}>
                      <div className="sign-in-btn-text d-flex">
                        <span>
                          <Image alt="" src={WhatsappLogo} />
                        </span>
                        <span>Get OTP via Whatsapp</span>
                      </div>
                    </button>
                  </div>
                </form>
              )}
              {showEmailLogin && (
                <div className="form-control-email-login d-flex-col">
                  {/* Email Field */}
                  <div className="input-sections">
                    <p className="label-text">Email</p>
                    <input
                      type="email"
                      style={{ width: "100%" }}
                      value={email}
                      className="number-input"
                      placeholder="Enter email"
                      onChange={(e) => {
                        const value = e.target.value;
                        setEmail(value);

                        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                        if (!emailRegex.test(value)) {
                          setEmailError("Please enter a valid email address");
                        } else {
                          setEmailError("");
                        }
                      }}
                    />
                    <p className="error-text">{emailError}</p>
                  </div>

                  {/* Password Field */}
                  <div className="input-sections">
                    <p className="label-text">Password</p>

                    <div className="password-input-wrapper">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        className="number-input"
                        placeholder="Enter password"
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setLoginError(""); // clear error while typing
                        }}
                      />

                      <span
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </span>
                    </div>

                    {loginError && <p className="error-text">{loginError}</p>}
                  </div>

                  {/* Login Button */}
                  <button
                    onClick={handleEmailLogin}
                    className={`sign-in-btn cursor-ptr email-login ${
                      email && password && !emailError ? "active" : ""
                    }`}
                    disabled={isLoading || !email || !password}
                    aria-busy={isLoading}
                    aria-label={isLoading && emailLoginInFlight.current ? "Logging in" : "Login"}>
                    {isLoading && emailLoginInFlight.current ? (
                      <CircularProgress size={20} color="inherit" aria-label="Logging in" />
                    ) : (
                      "Login"
                    )}
                  </button>
                </div>
              )}

              <div className="email-login-toggle-wrapper">
                <button
                  className="email-login-toggle-btn cursor-ptr"
                  onClick={() => setShowEmailLogin(!showEmailLogin)}>
                  {showEmailLogin ? "Login with Mobile" : "Login with Email"}
                </button>
              </div>
              <div className="sign-up-navigation-div ">
                <div className="new-to-medsy">
                  New User?{" "}
                  <Link href="/signUp">
                    <span className="sign-up-btn-txt">Sign up</span>
                  </Link>
                </div>
                {showEmailLogin && (
                  <div className="new-to-medsy forgot-password">
                    <Link href="/forgot-password">Forgot Password?</Link>
                  </div>
                )}
              </div>
              <div className="sign-in-other-login">
                <p>Try other login methods</p>
              </div>
              <div className="sign-in-sso-login">
                <button
                  className="email-sign-in-btn cursor-ptr"
                  onClick={(e) => handleGoogleSignIn(e, provider)}>
                  <Image src={GoogleIcon} alt="email" height={25} width={24} />
                </button>

                {/* <button
                  className="email-sign-in-btn cursor-ptr"
                  onClick={(e) => handleGoogleSignIn(e, facebookProvider)}>
                  <Image
                    src={facebookIcon}
                    alt="facebook"
                    height={25}
                    width={24}
                  />
                </button> */}
              </div>
              <div className="sign-in-rights-reserved">
                © 2026 Medsy.ai. All rights reserved.
              </div>
            </div>
          </div>
        )}
      </div>
      {isLoading && !emailLoginInFlight.current && <Loader />}
    </>
  );
};

export default SignInPage;

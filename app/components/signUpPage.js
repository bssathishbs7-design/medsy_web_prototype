"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Cookies from "js-cookie";
import GoogleIcon from "../../public/assests/svg/emailGoogleLogo.svg";
import MedsyLoginIcon from "../../public/assests/svg/medsyLogin.svg";
import MobileMedsyIcon from "../../public/assests/svg/mobileMedsyIcon.svg";
import WhatsappLogo from "../../public/assests/svg/whatappLogo.svg";
import facebookIcon from "../../public/assests/svg/facebookloginIcon.svg";
const Otp = dynamic(() => import("../components/otpCommon"), { ssr: false });
const Loader = dynamic(() => import("../loading"), { ssr: false });
import Tooltip from "@mui/material/Tooltip";
const CommonDropdown = dynamic(
  () => import("../helper/common/commonDropDown"),
  { ssr: false },
);
const Checkbox = dynamic(() => import("@mui/material/Checkbox"), {
  ssr: false,
});
import {
  isValidPhoneNumber,
  isPossiblePhoneNumber,
} from "react-phone-number-input";
import {
  getCourseList,
  getOTP,
  googleSignUp,
  googleSignIn,
  mobileSignUp,
  signUpGetOtp,
  getYearList,
  linkedinSignIn,
  linkedinSignUp,
} from "../helper/apicalls/signUp";

import {
  GoogleAuthProvider,
  signInWithPopup,
  GithubAuthProvider,
  FacebookAuthProvider,
} from "firebase/auth";
import { firebaseauth } from "../fireBaseConfig";
import "../styles/scss/signUp.scss";
import "react-phone-number-input/style.css";
import { getExampleNumber } from "libphonenumber-js";
import metadata from "libphonenumber-js/metadata.min.json";
const CountryPicker = dynamic(() => import("../common/countryPicker"));
import COUNTRIES_DATA from "../../public/assests/json/countries.json";

const SignUpPage = ({ setSign, setOpen }) => {
  const loginMethodRef = React.useRef(null);
  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [nameError, setNameError] = useState("");
  const [courseError, setCourseError] = useState("");
  const [courseList, setCourseList] = useState([]);
  const [otpOpen, setOtpOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [checked, setChecked] = useState(false);
  const [selectedCourse, setSelectedcourse] = useState("");
  const [data, setData] = useState({});
  const [userOtp, setUserOtp] = useState(null);
  const [disableGoogle, setDisableGoogle] = useState(false);
  const [ssoMethod, setSsoMethod] = useState("");
  const [disableNumber, setDisableNumber] = useState(false);
  const [loginMethod, setLoginMethod] = useState("");
  const [userExist, setUserExist] = useState(false);
  const [isuserExistMsg, setIsUserExistMsg] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [formattedPhoneNum, setFormattedPhoneNum] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [referralError, setReferralError] = useState("");
  const [yearData, setYearData] = useState([]);
  const [selectedYear, setSelectedYear] = useState("");
  const defaultCountry = COUNTRIES_DATA.find((c) => c.dial_code === "+91");

  const [selectedCountry, setSelectedCountry] = useState(defaultCountry);
  const [seconds, setSeconds] = useState(59);
  const institution =
    (typeof window !== "undefined" && localStorage?.getItem("institution")) ||
    "medsy";
  const [ssoUser, setSsoUser] = useState([
    {
      name: "",
      email: "",
      uid: "",
      linkedin_id: "",
    },
  ]);
  const [yearError, setYearError] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const test = searchParams.get("test");
  const path = usePathname();
  const provider = new GoogleAuthProvider();
  const githubProvider = new GithubAuthProvider();
  const facebookProvider = new FacebookAuthProvider();
  const [phoneError, setPhoneError] = useState("");

  const getPhoneCountryFromDialCode = (countryObj) => {
    if (!countryObj || !countryObj.code) return "UNKNOWN";

    const isoCode = countryObj.code;

    return isoCode === "IN" ? "IND" : isoCode;
  };

  const phoneCountry = getPhoneCountryFromDialCode(selectedCountry);

  const handleFacebookLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await signInWithPopup(firebaseauth, facebookProvider);
      console.log("facebook result", result);
      const firebaseUser = result.user;

      setUser(firebaseUser);
      setSsoMethod("facebook");

      const email =
        firebaseUser.email ||
        firebaseUser?.providerData?.[0]?.email ||
        `${firebaseUser.uid}@facebook.com`;

      const userData = {
        uid: firebaseUser.uid,
        email,
        login_method: "facebook",
      };

      // 🔥 CHECK IF USER EXISTS
      const loginres = await googleSignIn(userData);
      const response = await loginres.json();

      // ✅ USER EXISTS → LOGIN
      if (response[0]?.token) {
        const { token, username, course, institution, role, university } =
          response[0];

        const safeInstitution = institution?.[0] || "medsy";

        Cookies.set("token", token);
        localStorage.setItem("token", token);
        localStorage.setItem("course", course);
        localStorage.setItem("name", JSON.stringify(username));
        localStorage.setItem("institution", safeInstitution);
        localStorage.setItem("role", role);

        if (role === "superadmin") {
          localStorage.setItem("universityArray", JSON.stringify(university));
          localStorage.setItem("institutionArray", JSON.stringify(institution));
          window.location.href = "/universities";
          return;
        }

        router.replace(`/${safeInstitution}/dashboard`);
        return;
      }

      // 🆕 NEW USER → SIGNUP FLOW
      loginMethodRef.current = "facebook";
      setSSO("facebook", firebaseUser);
    } catch (error) {
      console.error("Facebook login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const validatePhoneNumber = (number, country) => {
    if (!country || !country.validation) return "Required!";

    const {
      validFirstDigits,
      restrictedPrefixes,
      firstDigitError,
      minLength,
      maxLength,
    } = country.validation;

    if (!number) return "Required!";

    if (number.length < minLength || number.length > maxLength) {
      return `Phone number must be ${minLength} digits`;
    }

    if (validFirstDigits?.length) {
      const firstDigit = number.charAt(0);
      if (!validFirstDigits.includes(firstDigit)) {
        return firstDigitError || "Invalid phone number";
      }
    }

    if (restrictedPrefixes?.length) {
      for (const prefix of restrictedPrefixes) {
        if (number.startsWith(prefix)) {
          return "Phone number cannot start with this number";
        }
      }
    }

    return "";
  };

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const referral = queryParams.get("referral_code");
    if (referral) {
      setReferralCode(referral);
    }
  }, []);

  const getNumericCountryCode = (country) => {
    if (!country?.dial_code) return "";
    return country.dial_code;
  };

  const handleCodeChange = (e) => {
    let value;
    if (e) {
      value = e.target.value;
    } else {
      value = "";
    }
    if (value.length < 9) {
      setReferralError("code must contain 9 digits");
      setUserExist(false);
    } else {
      setReferralError("");
    }
    setReferralCode(value.toUpperCase());
  };

  // const spilitingCountryCode = (value) => {
  //   const phoneNumber = parsePhoneNumber(value);
  //   const code = getCountryCallingCode(phoneNumber?.country);
  //   const countrycode = value?.slice(0, code?.length + 1);
  //   const num = value?.slice(code?.length + 1, value?.length);
  //   setFormattedPhoneNum(num);
  //   setCountryCode(countrycode);
  // };

  // const handlePhoneChange = (value) => {
  //   setIsUserExistMsg("");
  //   setNumber(value);
  //   if (!value) {
  //     setError("Required!");
  //     return;
  //   }
  //   if (value.length > 5) {
  //     if (!isPossiblePhoneNumber(value)) {
  //       setError("Incomplete phone number!");
  //       return;
  //     }
  //     if (!isValidPhoneNumber(value)) {
  //       setError("Invalid phone number!");
  //       return;
  //     }
  //   } else {
  //     setError("");
  //     return;
  //   }
  //   setError("");
  //   spilitingCountryCode(value);
  // };
  const handleChangeValue = (e) => {
    let inputValue = e.target.value.replace(/\D/g, "");

    if (!selectedCountry) {
      setNumber(inputValue);
      return;
    }

    if (!selectedCountry?.validation) return;

    const { minLength, maxLength } = selectedCountry.validation;

    // ⛔ stop typing beyond max length
    if (inputValue.length > maxLength) return;

    setNumber(inputValue);
    setUserExist(false);
    setIsUserExistMsg("");

    const validationError = validatePhoneNumber(inputValue, selectedCountry);

    setPhoneError(validationError);
  };

  // const handleCheckUserPhone = async (e) => {
  //   e.preventDefault();
  //   try {
  //     if (
  //       !error &&
  //       !nameError &&
  //       !courseError &&
  //       name &&
  //       isValidPhoneNumber(number) &&
  //       selectedCourse
  //     ) {
  //       setIsLoading(true);
  //       const phonedata = { phone: number };
  //       const res = await checkUserExistFunc(phonedata);
  //       const userRes = await res.json();
  //       if (userRes.userexists) {
  //         setIsUserExistMsg("User Already Exist!");
  //       } else {
  //         handleSignUp();
  //       }
  //     } else {
  //       if (!name || nameError) {
  //         handleName();
  //       }
  //       if (!selectedCourse || courseError) {
  //         handleSelectCourse();
  //       }
  //       if (!number || !isValidPhoneNumber(number) || error) {
  //         handlePhoneChange(number);
  //       }
  //     }
  //   } catch (error) {
  //     console.log(error);
  //     return error;
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const handleCheckBoxChange = () => {
    setChecked((prev) => !prev);
  };

  // const handleName = (e) => {
  //   const value = e?.target?.value || "";
  //   setName(value);
  //   const hasLetter = /^[A-Za-z ]+$/.test(value);
  //   if (!hasLetter || value.trim() === "" || value.trim().length < 3) {
  //     setNameError("Required !");
  //   } else {
  //     setNameError("");
  //   }
  // };

  const handleName = (e) => {
    e.target.value = e.target.value.replace(/[^A-Za-z ]/g, "");

    const value = e.target.value || "";
    if (value[0] !== " " && value.length <= 25) {
      setName(value);
    }

    const hasLetter = /^[A-Za-z ]+$/.test(value);
    if (!hasLetter || value.trim() === "" || value.trim().length < 3) {
      setNameError("Required !");
    } else {
      setNameError("");
    }
  };

  const handleSelectCourse = (e) => {
    setSelectedYear("");
    let value;
    if (e) {
      value = e.target.value;
    } else {
      value = "";
    }
    if (!value || value === "") {
      setCourseError("Required !");
    } else if (value) {
      setCourseError("");
    }
    setSelectedcourse(value);
  };
  const handleSelectYear = (e) => {
    let value;
    if (e) {
      value = e.target.value;
    } else {
      value = "";
    }
    if (!value || value === "") {
      setYearError("Required !");
    } else if (value) {
      setYearError("");
    }
    setSelectedYear(value);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    try {
      if (
        !error &&
        !nameError &&
        !courseError &&
        name &&
        number &&
        selectedCountry &&
        selectedCourse &&
        selectedYear
      ) {
        setIsLoading(true);
        const user = {
          username: name,
          phone: number,
          course: selectedCourse,
          year: selectedYear,
        };
        setData(user);
        let phonedata;
        if (referralCode) {
          phonedata = {
            phone: number,
            country_code: getNumericCountryCode(selectedCountry),
            refered_by: referralCode,
          };
        } else if (test && test === "true") {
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
        const otp1 = await signUpGetOtp(phonedata);
        const otpres = await otp1.json();
        if (otp1.ok) {
          if (!otpres?.userexists && !otpres?.already_linked) {
            setOtpOpen(true);
            setLoginMethod("whatsapp");
            setSeconds(otpres?.remaining_seconds || 59);
          } else {
            setUserExist(true);
            setReferralError("");
            setSeconds(59);
          }
        } else {
          if (!otpres?.referral_code) {
            setReferralError("Invalid Code!");
            setUserExist(false);
            setSeconds(59);
          }
        }
      } else {
        if (!name || nameError) {
          handleName();
        }
        if (!selectedCourse || courseError) {
          handleSelectCourse();
        }
        if (!number || !isValidPhoneNumber(number) || error) {
          handlePhoneChange(number);
        }
      }
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };
  const handleEmailLogin = async (e, providerType) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await signInWithPopup(firebaseauth, providerType);
      console.log("result", result);
      const firebaseUser = result.user;
      localStorage.setItem("sso_uid", firebaseUser.uid);
      localStorage.setItem("sso_email", firebaseUser.email || "");
      localStorage.setItem("sso_name", firebaseUser.displayName || "");
      localStorage.setItem(
        "sso_method",
        providerType instanceof GoogleAuthProvider
          ? "google"
          : providerType instanceof FacebookAuthProvider
            ? "facebook"
            : "github",
      );
      setUser(firebaseUser);
      const method =
        providerType instanceof GoogleAuthProvider
          ? "google"
          : providerType instanceof FacebookAuthProvider
            ? "facebook"
            : "github";

      setSsoMethod(method);

      const userData = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        login_method: method,
      };
      const loginres = await googleSignIn(userData);
      const response = await loginres.json();
      if (response[0]?.token) {
        const { token, username, course, institution, role, university } =
          response[0];

        const safeInstitution = institution?.[0] || "medsy";

        // Save auth
        Cookies.set("token", token);
        localStorage.setItem("token", token);
        localStorage.setItem("course", course);
        localStorage.setItem("name", JSON.stringify(username));
        localStorage.setItem("institution", safeInstitution);
        localStorage.setItem("role", role);

        // Superadmin redirect
        if (role === "superadmin") {
          localStorage.setItem("universityArray", JSON.stringify(university));
          localStorage.setItem("institutionArray", JSON.stringify(institution));
          window.location.href = "/universities";
          return;
        }

        router.replace(`/${safeInstitution}/dashboard`);
        return;
      }
      loginMethodRef.current = method;
      setSSO(method, firebaseUser);
    } catch (error) {
      console.log("Google signup/login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCourseList = async () => {
    setIsLoading(true);
    try {
      const courseData = await getCourseList();
      const data = await courseData.json();
      setCourseList(data);

      return data;
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchYear = async (course) => {
    // setIsLoading(true);
    try {
      const yearData = await getYearList(course);
      const data = await yearData.json();
      setYearData(data);

      return data;
    } catch (error) {
      return error;
    } finally {
      // setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseList();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchYear(selectedCourse);
    }
  }, [selectedCourse]);
  const handleLoginClick = () => {
    setUserExist(false);
    if (path.includes("/learn")) {
      // setSign(false);
      handleSignUp();
    } else {
      router.push("/signIn");
    }
  };
  const PhoneSignup = async (userData) => {
    try {
      setIsLoading(true);
      const res = await mobileSignUp(userData);
      const result = await res.json();
      if (res.ok || result[0]?.token) {
        const token = result[0]?.token;
        const name = result[0]?.username;
        const course = result[0]?.course;
        const newuser = result[0]?.newuser;
        if (path.includes("/signUp")) {
          localStorage.setItem("token", token);
          localStorage.setItem("course", course);
          localStorage.setItem("newuser", newuser);
          localStorage.setItem("name", JSON.stringify(name));
        } else {
          Cookies.set("token", token);
          Cookies.set("course", course);
          Cookies.set("newuser", newuser);
          Cookies.set("name", JSON.stringify(name));
        }
        if (!path.includes("/learn")) {
          router.push(`/${institution}/dashboard`).then(() => {
            window.location.reload();
          });
        } else {
          setOpen(false);
          window.location.reload();
        }
      }
      setIsLoading(false);
      return result;
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  const setSSO = (method, firebaseUser) => {
    setDisableGoogle(true);
    setLoginMethod(method);
    setSsoMethod(method);

    setName(
      firebaseUser.displayName ||
        firebaseUser?.providerData?.[0]?.displayName ||
        "",
    );

    setEmail(
      firebaseUser.email ||
        firebaseUser?.providerData?.[0]?.email ||
        `${firebaseUser.uid}@facebook.com`,
    );

    setSsoUser([
      {
        email: firebaseUser.email,
        name: firebaseUser.displayName,
        uid: firebaseUser.uid,
        profile: firebaseUser.photoURL,
      },
    ]);
  };

  const handlePhoneSignUp = async (e) => {
    e.preventDefault();
    try {
      const userData = {
        username: name,
        phone_no: number,
        course: selectedCourse,
        login_method: "whatsapp",
      };
      if (selectedCourse && selectedCourse !== "Select" && name) {
        const res = PhoneSignup(userData);
      } else {
        if (!name) {
          setNameError("Required !");
        }
        if (!selectedCourse || selectedCourse === "Select") {
          setCourseError("Required !");
        }
      }
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  const GoogleSignup = async (userData) => {
    try {
      setIsLoading(true);
      const res = await googleSignUp(userData);
      const result = await res.json();
      if (res.ok || result[0]?.token) {
        const token = result[0]?.token;
        const name = result[0]?.username;
        const course = result[0]?.course;
        const newuser = result[0]?.newuser;

        if (path.includes("/signUp")) {
          localStorage.setItem("token", token);
          localStorage.setItem("course", course);
          localStorage.setItem("newuser", newuser);
          localStorage.setItem("name", JSON.stringify(name));
        } else {
          Cookies.set("token", token);
          Cookies.set("course", course);
          Cookies.set("newuser", newuser);
          Cookies.set("name", JSON.stringify(name));
        }
        if (!path.includes("/learn")) {
          router.push(`/${institution}/dashboard`).then(() => {
            window.location.reload();
          });
        } else {
          setOpen(false);
          window.location.reload();
        }
      }
      setIsLoading(false);
      return result;
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  const Linkedinsignupfunc = async (userData) => {
    try {
      setIsLoading(true);
      const res = await linkedinSignUp(userData);
      const result = await res.json();
      if (res.ok || result[0]?.token) {
        const token = result[0]?.token;
        const name = result[0]?.username;
        const course = result[0]?.course;
        const newuser = result[0]?.newuser;

        if (path.includes("/signUp")) {
          localStorage.setItem("token", token);
          localStorage.setItem("course", course);
          localStorage.setItem("newuser", newuser);
          localStorage.setItem("name", JSON.stringify(name));
        } else {
          Cookies.set("token", token);
          Cookies.set("course", course);
          Cookies.set("newuser", newuser);
          Cookies.set("name", JSON.stringify(name));
        }
        if (!path.includes("/learn")) {
          router.push(`/${institution}/dashboard`).then(() => {
            window.location.reload();
          });
        } else {
          setOpen(false);
          window.location.reload();
        }
      }
      setIsLoading(false);
      return result;
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async (e) => {
    e.preventDefault();

    if (!number || error) {
      setError("Mobile number is required");
      return;
    }

    const phoneData = {
      phone: number,
      country_code: getNumericCountryCode(selectedCountry),
    };
    try {
      const otpRes = await signUpGetOtp(phoneData);
      const res = await otpRes.json();

      if (otpRes.ok) {
        if (!res?.userexists && !res?.already_linked) {
          setOtpOpen(true);
          setLoginMethod("google");
          setSeconds(res?.remaining_seconds || 59);
        } else {
          setUserExist(true);
          setError("");
          setSeconds(59);
        }
      } else {
        setError(res?.message || "Failed to send OTP");
        setUserExist(false);
        setSeconds(59);
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    }
  };

  const handleLinkedinLogin = async (e) => {
    e.preventDefault();

    const redirectUri = `${window.location.origin}/linkedin/callback`; // This must be registered in your LinkedIn app settings
    const scope = "openid%20profile%20email";
    const clientId = process.env.NEXT_PUBLIC_URL_CLIENT_ID;

    if (!clientId) {
      alert("Missing LinkedIn Client ID");
      return;
    }

    const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri,
    )}&scope=${scope}`;

    const popup = window.open("", "_blank", "width=600,height=600");

    if (!popup) {
      alert("Popup blocked! Please allow popups for this site.");
      return;
    }

    popup.location.href = authUrl;

    setIsLoading(true);

    const interval = setInterval(async () => {
      try {
        if (popup.closed) {
          clearInterval(interval);
          setIsLoading(false);
          alert("Popup closed before completing login.");
          return;
        }

        const popupUrl = popup.location.href;

        if (popupUrl.startsWith(window.location.origin)) {
          const urlObj = new URL(popupUrl);
          const code = urlObj.searchParams.get("code");

          if (code) {
            popup.close();
            clearInterval(interval);

            const data = { url: redirectUri };
            try {
              const res = await linkedinSignIn(data, code);
              const result = await res.json();

              if (res.ok && result[0]?.token) {
                const { token, username: name, course, newuser } = result[0];

                if (path.includes("/signUp")) {
                  localStorage.setItem("token", token);
                  localStorage.setItem("course", course);
                  localStorage.setItem("newuser", newuser);
                  localStorage.setItem("name", JSON.stringify(name));
                } else {
                  Cookies.set("token", token);
                  Cookies.set("course", course);
                  Cookies.set("newuser", newuser);
                  Cookies.set("name", JSON.stringify(name));
                }

                if (!path.includes("/learn")) {
                  router.push(`/${institution}/dashboard`).then(() => {
                    window.location.reload();
                  });
                } else {
                  setOpen(false);
                  window.location.reload();
                }
              } else {
                setSsoMethod("linkedin");
                setSsoUser([
                  {
                    name: result?.username,
                    email: result?.email,
                    profile: result?.profile,
                    linkedin_id: result?.linkedin_id,
                  },
                ]);
                setName(result?.username);
                setEmail(result?.email);
                setDisableGoogle(true);
              }
            } catch (error) {
              console.error("LinkedIn sign-in error:", error);
            } finally {
              setIsLoading(false);
            }
          }
        }
      } catch (error) {}
    }, 500);
  };

  const handleNaviagtion = (e) => {
    e.preventDefault();
    if (path.includes("/learn")) {
      setSign(false);
    } else {
      router.push("/signIn");
    }
  };
  const checkUserExist = async (userData) => {
    setIsLoading(true);
    try {
      const loginres = await googleSignIn(userData);
      if (loginres.ok) {
        const response = await loginres.json();

        if (response[0]?.token) {
          const token = response[0]?.token;
          const name = response[0]?.username;
          const course = response[0]?.course;
          const newuser = response[0]?.newuser;
          const institution = response[0]?.institution[0] || "medsy";
          const role = response[0]?.role;
          const university = response[0]?.university;

          if (path.includes("/signUp")) {
            localStorage.setItem("token", token);
            localStorage.setItem("course", course);
            localStorage.setItem("newuser", newuser);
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
          } else {
            Cookies.set("token", token);
            Cookies.set("course", course);
            Cookies.set("newuser", newuser);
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
            router.push(`/${institution}/dashboard`).then(() => {
              window.location.reload();
            });
          } else {
            setOpen(false);
            window.location.reload();
          }
        } else {
          setDisableGoogle(true);
        }
        setDisableGoogle(true);
      }
    } catch (error) {
      setIsLoading(false);
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpSuccess = async () => {
    const login_method = loginMethod || localStorage.getItem("sso_method");

    const uid = ssoUser?.[0]?.uid || localStorage.getItem("sso_uid");

    const emailVal = email || localStorage.getItem("sso_email");

    if (!uid || !login_method) {
      console.log("Missing SSO data after OTP");
      return;
    }

    const userData = {
      username: name,
      email: emailVal,
      uid,
      phone_no: number,
      country_code: getNumericCountryCode(selectedCountry),
      phone_country: phoneCountry,
      course: selectedCourse,
      year: selectedYear,
      login_method,
      ...(referralCode && { refered_by: referralCode }),
    };

    const res = await googleSignUp(userData);
    const result = await res.json();

    if (result?.[0]?.token) {
      const u = result[0];

      localStorage.setItem("token", u.token);
      localStorage.setItem("course", u.course);
      localStorage.setItem("name", JSON.stringify(u.username));
      localStorage.setItem("institution", u.institution?.[0] || "medsy");
      localStorage.setItem("role", u.role);

      // cleanup
      localStorage.removeItem("sso_uid");
      localStorage.removeItem("sso_email");
      localStorage.removeItem("sso_name");
      localStorage.removeItem("sso_method");

      if (u.role === "superadmin") {
        window.location.href = "/universities";
        return;
      }

      window.location.href = `/${u.institution?.[0] || "medsy"}/dashboard`;
    }
  };

  useEffect(() => {
    if (user) {
      setName(user?.providerData[0].displayName || user?.displayName);
      setEmail(user?.providerData[0].email || user?.email);
      setSsoUser([
        {
          email: user?.providerData[0].email || user.email,
          name: user?.providerData[0].displayName || user.displayName,
          uid: user.uid,
          profile: user.photoURL || user?.providerData[0].photoURL,
        },
      ]);
    }
  }, [user]);

  useEffect(() => {
    if (userOtp) {
      setOtpOpen(true);
    }
  }, [userOtp]);

  // useEffect(() => {
  //   const token = Cookies.get("token");

  //   if (token && !path.includes("/learn")) {
  //     setTimeout(() => {
  //       router.replace(`/${institution}/dashboard`);
  //     }, 0);
  //   }
  // }, [router.isReady]);

  useEffect(() => {
    const number = localStorage.getItem("number");
    if (number) {
      setNumber(number);
      setDisableNumber(true);
      localStorage.removeItem("number");
    }
  }, []);

  useEffect(() => {
    const method = localStorage.getItem("sso_method");

    if (method) {
      setLoginMethod(method);
      setEmail(localStorage.getItem("sso_email") || "");
      setName(localStorage.getItem("sso_name") || "");

      setSsoUser([
        {
          uid: localStorage.getItem("sso_uid"),
          email: localStorage.getItem("sso_email"),
          name: localStorage.getItem("sso_name"),
          profile: "",
        },
      ]);
    }
  }, []);

  useEffect(() => {
    const uid = localStorage.getItem("sso_uid");
    const email = localStorage.getItem("sso_email");
    const name = localStorage.getItem("sso_name");
    const method = localStorage.getItem("sso_method");

    if (uid && method) {
      setLoginMethod(method);
      setSsoMethod(method);
      setDisableGoogle(true);

      setName(name || "");
      setEmail(email || "");

      setSsoUser([
        {
          uid,
          email,
          name,
          profile: "",
        },
      ]);
    }
  }, []);

  useEffect(() => {
    var cookieValue = Cookies.get("create_new");

    if (cookieValue) {
      setSsoMethod(cookieValue);
      var user_data_name = Cookies.get("user_data_name");
      var user_data_email = Cookies.get("user_data_email");
      setDisableGoogle(true);
      if (cookieValue !== "linkedin") {
        if (user_data_name && user_data_email) {
          setName(user_data_name);
          setEmail(user_data_email);
          setDisableGoogle(true);
          setSsoUser([
            {
              name: user_data_name,
              email: user_data_email,
              uid: Cookies.get("user_data_uid"),
              profile: Cookies.get("user_data_photo"),
            },
          ]);
        }
      } else {
        setName(user_data_name);
        setEmail(user_data_email);
        setSsoUser([
          {
            name: user_data_name,
            email: user_data_email,
            profile: Cookies.get("user_data_photo"),
            linkedin_id: Cookies.get("user_data_linkedin_id"),
          },
        ]);
      }
    }
  }, []);

  useEffect(() => {
    // When country changes → reset phone number & errors
    setNumber("");
    setPhoneError("");
    setUserExist(false);
    setIsUserExistMsg("");
  }, [selectedCountry]);

  const handleSSOSignUp = async (e) => {
    e.preventDefault();

    if (!number || phoneError) {
      setPhoneError("Mobile number is required");
      return;
    }

    if (loginMethod === "facebook" && !email) {
      setError("Email is required for Facebook signup");
      return;
    }

    const phoneData = {
      phone: number,
      country_code: getNumericCountryCode(selectedCountry),
    };
    const otpRes = await signUpGetOtp(phoneData);

    if (otpRes.ok) {
      const res = await otpRes.json();
      setOtpOpen(true);
      // 🔥 KEEP ORIGINAL METHOD
      // DO NOT CHANGE loginMethod HERE
      setSeconds(res?.remaining_seconds || 59);
    }
  };

  return (
    <>
      <div className="header-medsy-icon">
        <div className="medsy-icon">
          <Image alt="" src={MedsyLoginIcon} />
        </div>
      </div>
      <div className="sign-up-main-page d-flex-col">
        {otpOpen ? (
          <Otp
            sigup={true}
            userOtp={userOtp}
            number={number}
            countryCode={getNumericCountryCode(selectedCountry)}
            name={name}
            selectedCourse={selectedCourse}
            loginMethod={loginMethod}
            referralCode={referralCode}
            selectedYear={selectedYear}
            setOpen={setOpen}
            seconds={seconds}
            setSeconds={setSeconds}
            onOtpSuccess={handleOtpSuccess}
            phoneCountry={phoneCountry}
          />
        ) : (
          <div className="sig-up-container d-flex-col">
            <div className="signup-forms-container">
              <div className="mobile-sign-up d-flex-col">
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
                <p className="sign-up-text">Sign-up</p>
                <form
                  className="form-control d-flex-col"
                  onSubmit={
                    disableGoogle || disableNumber
                      ? disableNumber
                        ? handlePhoneSignUp
                        : handleSSOSignUp
                      : handleSignUp
                  }
                >
                  <div className="input-sections">
                    <p className="label-text">Name*</p>
                    <input
                      type="text"
                      value={name}
                      className="number-input"
                      placeholder="Enter Name"
                      style={{
                        border: nameError
                          ? "1px solid var(--deleteButtonText)"
                          : null,
                      }}
                      onInput={(e) => handleName(e)}
                    />
                    <p className="error-text">{nameError}</p>
                  </div>
                  {disableGoogle && (
                    <div className="input-sections">
                      <p className="label-text">Email</p>
                      <input
                        type="email"
                        value={email}
                        className="number-input"
                        placeholder="Enter email"
                        readOnly={loginMethod === "google"}
                        onChange={(e) => {
                          const value = e.target.value;
                          setEmail(value);

                          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                          if (!emailRegex.test(value)) {
                            setError("Please enter a valid email address");
                          } else {
                            setError("");
                          }
                        }}
                      />
                      <p className="error-text">{error}</p>
                    </div>
                  )}
                  <div className="input-sections-mobile">
                    <p className="label-text">Mobile Number*</p>
                    <div className="country-sigup">
                      <CountryPicker
                        defaultCountryCode={selectedCountry?.dial_code}
                        placeholder="Enter Mobile Number"
                        onChangeInput={handleChangeValue}
                        onSelect={setSelectedCountry}
                        selectedValue={selectedCountry}
                        inputValue={number}
                        className="country-sigup"
                        singup={true}
                      />
                      <p className="error-text">{phoneError}</p>
                    </div>
                  </div>

                  <div className="input-sections">
                    <p className="label-text">Course*</p>
                    <CommonDropdown
                      options={courseList}
                      onChange={handleSelectCourse}
                      value={selectedCourse}
                      name="course"
                      placeholder="Select your Course"
                      optionLabelKey="name"
                      optionValueKey="key"
                      className="select-input"
                    />
                    <p className="error-text">{courseError}</p>
                  </div>

                  <div className="input-sections">
                    <p className="label-text">Year*</p>
                    <CommonDropdown
                      options={yearData}
                      onChange={handleSelectYear}
                      value={selectedYear}
                      name="year"
                      placeholder="Please select year"
                      optionLabelKey="name"
                      optionValueKey="key"
                      className="select-input"
                    />
                    <p className="error-text">{yearError}</p>
                  </div>
                  <div className="input-sections">
                    <p className="label-text">Referral Code (Optional)</p>
                    <input
                      type="text"
                      value={referralCode || ""}
                      className="number-input"
                      // placeholder='Enter Referral Code'
                      maxLength="9"
                      style={{
                        border: referralError
                          ? "1px solid var(--deleteButtonText)"
                          : null,
                      }}
                      onInput={(e) => handleCodeChange(e)}
                    />
                    <p className="error-text">{referralError}</p>
                  </div>
                  <div className="checkbox d-flex-al gap-8">
                    <Checkbox
                      size="small"
                      checked={checked}
                      onChange={handleCheckBoxChange}
                      inputProps={{
                        "aria-label": "I agree to the Terms and Conditions",
                      }}
                      sx={{
                        "& .MuiSvgIcon-root": {
                          fill: "var(--primaryButtonTextColor)",
                        },
                      }}
                    />
                    <div className="label-text-terms">
                      I agree to the{" "}
                      <span>
                        {" "}
                        <Link href="/terms-and-conditions" target="_blank">
                          Terms & Conditions{" "}
                        </Link>
                      </span>
                    </div>
                  </div>
                  {/* <div className='already-exists-wrapper d-flex'>
                    <div
                      className={
                        userExist ? "error-box" : "already-exists-para"
                      }
                    >
                      User Already Exists!
                      <span
                        className='login-para'
                        onClick={() => {
                          handleLoginClick();
                        }}
                      >
                        Log in
                      </span>
                    </div>
                    {isuserExistMsg && (
                      <p className='user-exist'>{isuserExistMsg}</p>
                    )}
                  </div> */}
                  {userExist && (
                    <div className="error-box">
                      User Already Exists!
                      {/* <span
                        className="login-para"
                        onClick={() => {
                          handleLoginClick();
                        }}>
                        Log in
                      </span> */}
                    </div>
                  )}
                  <div className="sign-up-btn-container">
                    <button
                      type="submit"
                      className="sign-up-btn cursor-ptr"
                      disabled={
                        checked &&
                        name &&
                        !nameError &&
                        selectedCourse &&
                        !courseError &&
                        number &&
                        !phoneError &&
                        !error &&
                        (!disableGoogle || email)
                          ? false
                          : true
                      }
                      style={{
                        backgroundColor:
                          checked &&
                          name &&
                          !nameError &&
                          selectedCourse &&
                          !courseError &&
                          selectedYear &&
                          number &&
                          !phoneError &&
                          !error &&
                          (!disableGoogle || email)
                            ? "var(--primaryButtonTextColor)"
                            : "var(--background-color)",
                        color:
                          checked &&
                          name &&
                          !nameError &&
                          selectedCourse &&
                          selectedYear &&
                          !courseError &&
                          number &&
                          !phoneError &&
                          !error &&
                          (!disableGoogle || email)
                            ? "var(--background-color)"
                            : "var(--secondaryTextColor)",
                      }}
                    >
                      <div className="sign-up-btn-text d-flex">
                        <span>
                          <Image alt="" src={WhatsappLogo} />
                        </span>
                        <span>Get OTP via Whatsapp</span>
                      </div>
                    </button>
                  </div>
                </form>

                <div className="sign-in-navigation-div">
                  <div className="new-to-medsy">
                    Already have an account?{" "}
                    <span>
                      {" "}
                      <Link href={"/signIn"}>Login</Link>
                    </span>
                  </div>
                  {/* <Link href={`${path.includes}/signIn`}> */}
                  {/* <button
                    className='sign-in-btn cursor-ptr'
                    onClick={(e) => handleNaviagtion(e)}
                  >
                    Sign in
                  </button> */}
                  {/* </Link> */}
                </div>
                <div className="signup-sso">
                  <div className="sign-up-other-login">
                    <p>Or</p>
                  </div>
                  <div className="sign-in-sso-login">
                    <button
                      className="email-sign-in-btn cursor-ptr"
                      onClick={(e) => handleEmailLogin(e, provider)}
                    >
                      <Image
                        src={GoogleIcon}
                        alt="email"
                        height={25}
                        width={24}
                      />
                    </button>

                    {/* <button
                      className="email-sign-in-btn cursor-ptr"
                      onClick={handleFacebookLogin}
                    >
                      <Image
                        src={facebookIcon}
                        alt="facebook"
                        height={25}
                        width={24}
                      />
                    </button> */}

                    {/* <button
                    className="email-sign-in-btn cursor-ptr "
                    onClick={(e) => handleEmailLogin(e, githubProvider)}
                  >
                    <Image
                      src={GithubIcon}
                      alt="github"
                      height={25}
                      width={24}
                    />
                  </button>
                  <button
                    className="email-sign-in-btn cursor-ptr"
                    onClick={(e) => handleLinkedinLogin(e)}
                  >
                    <Image
                      src={LinkedinIcon}
                      alt="linkedin"
                      height={25}
                      width={24}
                    />
                  </button> */}
                  </div>
                  <div className="sign-in-terms-conditions">
                    By signing Up, you agree to
                    <span>
                      {" "}
                      <Link href="/terms-and-conditions" target="_blank">
                        {" "}
                        Terms & Conditions{" "}
                      </Link>
                    </span>{" "}
                    and
                    <span>
                      {" "}
                      <Link href="/privacy-policy" target="_blank">
                        Privacy Policy
                      </Link>
                    </span>{" "}
                    of Medsy.Ai
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      {isLoading && <Loader />}
    </>
  );
};

export default SignUpPage;

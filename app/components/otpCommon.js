import dynamic from "next/dynamic";
import React, { useEffect, useState, useRef, use } from "react";
import "../styles/scss/components/otpCommon.scss";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Cookies from "js-cookie";
import {
  verifyOtp,
  newUserVerifyOtp,
  signUpResendOtp,
  resendOtp,
  verifyForgetOtp,
} from "../helper/apicalls/signUp";
import "react-toastify/dist/ReactToastify.css";
import MobileMedsyIcon from "../../public/assests/svg/mobileMedsyIcon.svg";
import Image from "next/image";
import {
  getPrimaryInstitutionKey,
  persistPrimaryInstitution,
} from "../commonFunction/institutionRouting";

const MuiOtpInput = dynamic(
  () => import("mui-one-time-password-input").then((mod) => mod.MuiOtpInput),
  { ssr: false },
);
const Loader = dynamic(() => import("../loading"), { ssr: false });
const ToastContainer = dynamic(
  () => import("react-toastify").then((mod) => mod.ToastContainer),
  { ssr: false },
);

// import { toast } from "react-toastify";
// import { display } from "@mui/system";

const Otp = ({
  sigup,
  userOtp,
  number,
  name,
  selectedCourse,
  loginMethod,
  countryCode,
  referralCode,
  selectedYear,
  setOpen,
  seconds,
  setSeconds,
  onOtpSuccess,
  phoneCountry,
  loginType,
  email,
}) => {
  const [otp, setOtp] = useState("");
  const [response, setResponse] = useState({
    status: false,
    message: "",
    display: false,
  });
  const [error, setError] = useState(false);
  const [isSignUpUser, setIsSignUpUser] = useState(false);
  const [minutes, setMinutes] = useState(0);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const intervalRef = useRef(null);
  const searchParams = useSearchParams();
  const test = searchParams.get("test");
  const path = usePathname();
  const otpRef = useRef(null);

  useEffect(() => {
    const isSSO =
      loginMethod === "google" ||
      loginMethod === "facebook" ||
      loginMethod === "linkedin";

    if (
      (name &&
        number &&
        selectedCourse &&
        countryCode &&
        loginMethod === "whatsapp") ||
      isSSO
    ) {
      setIsSignUpUser(true);
    }
  }, [loginMethod]);

  // useEffect(() => {
  //   if (otp.trim().length === 4) {
  //     handleSendOTP();
  //   }
  // }, [otp]);

  const startTimer = () => {
    setMinutes(0);
    // setSeconds(59);
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setSeconds((prevSeconds) => {
        if (prevSeconds === 0) {
          setMinutes((prevMinutes) => {
            if (prevMinutes === 0) {
              clearInterval(intervalRef.current);
              return 0;
            } else {
              return prevMinutes - 1;
            }
          });
          return 0;
        } else {
          return prevSeconds - 1;
        }
      });
    }, 1000);
  };

  useEffect(() => {
    startTimer();
    return () => clearInterval(intervalRef.current);
  }, []);

  const handleChange = (newValue) => {
    if (/^\d*$/.test(newValue.trim())) {
      setOtp(newValue.trim());
    }
    setResponse({
      status: false,
      message: "",
      display: false,
    });
  };

  const focusFirstInput = () => {
    setTimeout(() => {
      const inputs = otpRef.current?.querySelectorAll("input");
      if (inputs && inputs.length > 0) {
        inputs[0].focus();
        inputs[0].setSelectionRange(0, 0);
      }
    }, 1000);
  };

  useEffect(() => {
    focusFirstInput();
  }, []);

  const resendOTP = async (e) => {
    e.preventDefault();
    if (isSignUpUser) {
      try {
        setIsLoading(true);
        const phoneNum = `${number}`;
        const phoneData = { phone: phoneNum, country_code: countryCode };
        const otpres = await signUpResendOtp(phoneData);
        if (otpres.ok) {
          const res = await otpres.json();
          if (res.message) {
            setSeconds(59);
          }
        }
        setOtp("");
        setResponse({
          status: true,
          message: "OTP Resent Successfully",
          display: true,
        });
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
        startTimer();
      }
    } else {
      try {
        setIsLoading(true);
        const phoneNum = `${number}`;
        const phoneData = { phone: phoneNum, country_code: countryCode };
        const otpres = await resendOtp(phoneData);
        if (otpres.ok) {
          const res = await otpres.json();
          if (res.message || !res.userexists) {
            setSeconds(59);
            focusFirstInput();
          }
        }
        setOtp("");
        setResponse({
          status: true,
          message: "OTP Resent Successfully",
          display: true,
        });
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
        setSeconds(59);
        focusFirstInput();
        startTimer();
      }
    }
  };

  const handleSendOTP = async () => {
    if (otp.trim().length !== 4) return;

    try {
      setIsLoading(true);
      const phoneNum = `${number}`;
      let phoneData;

      if (isSignUpUser) {
        if (test && test === "true") {
          phoneData = {
            phone_no: phoneNum,
            country_code: countryCode,
            login_method: loginMethod,
            username: name,
            phone_country: phoneCountry,
            course: selectedCourse,
            year: selectedYear,
            ...(referralCode && { refered_by: referralCode }),
            test: true,
          };
        } else {
          phoneData = {
            phone_no: phoneNum,
            country_code: countryCode,
            otp: Number(otp),
            login_method: loginMethod,
            username: name,
            phone_country: phoneCountry,
            course: selectedCourse,
            year: selectedYear,
            ...(referralCode && { refered_by: referralCode }),
          };
        }

        const otpres = await newUserVerifyOtp(phoneData);
        if (otpres.ok) {
          const res = await otpres.json();
          setResponse({
            status: true,
            message: "OTP verified successfully!",
            display: true,
          });

          if (onOtpSuccess) {
            onOtpSuccess();
          }

          if (loginMethod === "google" || loginMethod === "facebook") {
            return;
          }

          if (res[0]?.token) {
            const {
              token,
              course,
              newuser,
              username,
              institution,
              university,
              role,
            } = res[0];
            localStorage.setItem("token", token);
            localStorage.setItem("course", course);
            localStorage.setItem("newuser", newuser);
            localStorage.setItem("name", JSON.stringify(username));
            persistPrimaryInstitution(institution);
            localStorage.setItem("role", role);
            Cookies.set("token", token);
            Cookies.set("course", course);
            Cookies.set("newuser", newuser);
            Cookies.set("name", JSON.stringify(username));
            if (role === "superadmin") {
              localStorage.setItem(
                "universityArray",
                JSON.stringify(university),
              );
              localStorage.setItem(
                "institutionArray",
                JSON.stringify(institution),
              );
              window.location.href = "/universities";
            }
            if (!path.includes("/learn")) {
              const institutionKey = getPrimaryInstitutionKey(institution);
              router.push(`/${institutionKey}/dashboard`);
            } else {
              setOpen(false);
              window.location.reload();
            }
          }
        } else {
          setError(true);
          setResponse({
            status: false,
            message: errorResponse.message || "OTP verification failed",
            display: true,
          });
        }
      } else {
        if (test && test === "true") {
          phoneData = {
            phone: phoneNum,
            country_code: countryCode,
            test: true,
          };
        } else {
          phoneData = {
            phone: phoneNum,
            otp: Number(otp),
            country_code: countryCode,
          };
        }

        let otpRes;

        if (path.includes("forgot-password")) {
          if (loginType === "mobile") {
            phoneData = {
              phone: number,
              otp: otp,
              country_code: countryCode,
            };
          } else {
            phoneData = {
              email: email,
              otp: otp,
            };
          }

          otpRes = await verifyForgetOtp(phoneData);
        } else {
          otpRes = await verifyOtp(phoneData);
        }
        if (otpRes.ok) {
          const res = await otpRes.json();

          if (path.includes("forgot-password")) {
            if (loginType === "mobile") {
              localStorage.setItem("forgot_phone", number);
              localStorage.setItem("forgot_country_code", countryCode);
            } else {
              localStorage.setItem("forgot_email", email);
            }

            router.push("/reset-password");
            return;
          }
          if (res[0]?.token) {
            const {
              token,
              course,
              newuser,
              username,
              institution,
              university,
              role,
            } = res[0];
            localStorage.setItem("token", token);
            localStorage.setItem("course", course);
            localStorage.setItem("newuser", newuser);
            persistPrimaryInstitution(institution);
            localStorage.setItem("name", JSON.stringify(username));
            Cookies.set("token", token);
            Cookies.set("course", course);
            Cookies.set("newuser", newuser);
            Cookies.set("name", JSON.stringify(username));
            localStorage.setItem("role", role);
            if (role === "superadmin") {
              localStorage.setItem(
                "universityArray",
                JSON.stringify(university),
              );
              localStorage.setItem(
                "institutionArray",
                JSON.stringify(institution),
              );
              window.location.href = "/universities";
            }
            if (!path.includes("/learn")) {
              const institutionKey = getPrimaryInstitutionKey(institution);
              router.push(`/${institutionKey}/dashboard`);
              setResponse({
                status: true,
                message: "OTP verified successfully!",
                display: true,
              });
            } else {
              setOpen(false);
              window.location.reload();
            }
          }
        } else {
          setError(true);
          setResponse({
            status: false,
            message: errorResponse.message || "OTP verification failed",
            display: true,
          });
        }
      }
    } catch (error) {
      // toast.error("Invalid Otp Please try again");
      setResponse({
        status: false,
        message: "Invalid Otp Please try again",
        display: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!otp || otp.length < 4) {
      setError(true);
    } else if (test && test === "true") {
      setError(false);
      handleSendOTP();
    } else {
      setError(false);
      handleSendOTP();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit(e);
    }
  };

  useEffect(() => {
    let timer;
    if (response.display) {
      timer = setTimeout(() => {
        setResponse({
          status: false,
          message: "",
          display: false,
        });
      }, 3000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [response]);

  const maskPhoneNumber = (phoneNumber) => {
    if (!phoneNumber || phoneNumber.length < 6) return phoneNumber || "";

    const firstThree = phoneNumber.slice(0, 3);
    const lastThree = phoneNumber.slice(-3);
    const stars = "*".repeat(phoneNumber.length - 6);

    return `${firstThree}${stars}${lastThree}`;
  };

  return (
    <>
      <div className="otp-container d-flex-col">
        <div className="otp-box d-flex-col">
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
          <p className="sign-in-text">Verify mobile number</p>
          <div className="otp-verify-txt">
            <span>An OTP has been sent to your </span>
            <div>
              <span style={{ fontWeight: "700" }}>
                {countryCode} {maskPhoneNumber(number)}
              </span>
              <span> whatsapp mobile number</span>
            </div>
          </div>
          <div className="otp-header">Enter your OTP</div>

          <MuiOtpInput
            value={otp}
            ref={otpRef}
            length={4}
            onChange={(value) => {
              const cleaned = value.replace(/\D/g, "");
              if (cleaned.length <= value.length) {
                handleChange(cleaned);
              }
            }}
            onKeyDown={handleKeyDown}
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
                if (!/^[0-9]$/.test(e.key) && !allowedKeys.includes(e.key)) {
                  e.preventDefault();
                }
              },
            }}
          />

          {response.display &&
            (response?.status ? (
              <div className="otp-success">{response.message}</div>
            ) : (
              <div className="error-box">{response.message}</div>
            ))}

          <div className="otp-expire-wrapper d-flex">
            <p>
              Resend OTP in:{" "}
              <span
                style={{
                  fontWeight: 600,
                  color: "var(--primaryGreenBtnColor)",
                }}
              >
                {minutes < 10 ? `0${minutes}` : minutes}:
                {seconds < 10 ? `0${seconds}` : seconds}
              </span>
            </p>
            <button
              className="resend-btn"
              disabled={seconds > 0 || minutes > 0}
              style={{
                color:
                  seconds > 0 || minutes > 0
                    ? "#00a575"
                    : "var(--darkGreenTextColor)",
                cursor: seconds > 0 || minutes > 0 ? "not-allowed" : "pointer",
                display: seconds > 0 || minutes > 0 ? "none" : "block",
              }}
              onClick={resendOTP}
            >
              Resend OTP
            </button>
          </div>
          <button
            className={
              !otp || otp.length < 4
                ? "submit-btn d-flex disabled"
                : "submit-btn d-flex cursor-ptr"
            }
            onClick={(e) => handleSubmit(e)}
          >
            Verify Whatsapp OTP
          </button>
        </div>
      </div>
      <ToastContainer />
      {isLoading && <Loader />}
    </>
  );
};

export default Otp;

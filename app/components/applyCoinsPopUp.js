"use client";

import { useEffect, useRef, useState } from "react";
import Modal from "@mui/material/Modal";
import Stack from "@mui/material/Stack";
import "../styles/scss/components/applyCoinsPopUp.scss";
import Switch from "@mui/material/Switch";
import { styled } from "@mui/material/styles";
import { applyPromoCode } from "../helper/apicalls/components/subscriptions";
import Cookies from "js-cookie";
import MedsyLogo from "../../public/assests/svg/medsyLogo.svg";
import Image from "next/image";
import tickIcon from "../../public/assests/svg/tickIcon.svg";
import { applyCouponApi, getCouponDetails } from "../helper/apicalls/profile";
// import CrossIcon from '../../public/assests/svg/crossIcon.svg';

const ApplyCoinsPopUp = ({
  isCardClicked,
  setisCardClicked,
  coins,
  packageData,
  couponValue,
  setcouponValue,
  reducedCoins,
  setreducedCoins,
  buyPackage,
  discountValue,
  setdiscountValue,
}) => {
  const [isCoinsApplied, setisCoinsApplied] = useState(false);
  const [currentApplyedCoupon, setCurrentAppliedCoupon] = useState("");
  const [currPrice, setcurrPrice] = useState(packageData?.price);
  const [couponError, setcouponError] = useState("");
  const [couponApplyedText, setCouponApplyedText] = useState("");
  const isFirstRender = useRef(true);
  const token = Cookies.get("token");
  // const course = Cookies.get('course');
  const AntSwitch = styled(Switch)(({ theme }) => ({
    width: 28,
    height: 16,
    padding: 0,
    display: "flex",
    "&:active": {
      "& .MuiSwitch-thumb": {
        width: 15,
      },
      "& .MuiSwitch-switchBase.Mui-checked": {
        transform: "translateX(9px)",
      },
    },
    "& .MuiSwitch-switchBase": {
      padding: 2,
      "&.Mui-checked": {
        transform: "translateX(12px)",
        color: "#fff",
        "& + .MuiSwitch-track": {
          opacity: 1,
          backgroundColor: "#00A575",
        },
      },
    },
    "& .MuiSwitch-thumb": {
      boxShadow: "0 2px 4px 0 rgb(0 35 11 / 20%)",
      width: 12,
      height: 12,
      borderRadius: 6,
      transition: theme.transitions.create(["width"], {
        duration: 200,
      }),
    },
    "& .MuiSwitch-track": {
      backgroundColor: "#BFBFBF",
    },
    "& .Mui-checked + .MuiSwitch-track": {
      backgroundColor: "#00A575",
    },
  }));

  // const applyCoinsOrCoupon = async () => {
  //   const payload = {
  //     coins: coins ? coins : 0,
  //     coupon: couponValue,
  //     subscription: packageData?.id,
  //   };
  //   try {
  //     const res = await applyPromoCode(token, payload);
  //     const data = await res.json();
  //     setcurrPrice(
  //       data && data?.discount_price && data?.price_deduction
  //         ? data?.discount_price - data?.price_deduction
  //         : currPrice
  //     );
  //     setcouponError(data && data?.coupon_error);
  //     setreducedCoins(data && data?.price_deduction);
  //     setdiscountValue(data && data?.discount);
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  // useEffect(() => {
  //   applyCoinsOrCoupon();
  // }, []);

  const applyCoinsOrCoupon = async () => {
    const payload = {
      coupon: couponValue,
      current_price: currPrice,
      subscription: packageData?.id,
    };
    try {
      const res = await applyCouponApi(token, payload);
      const data = await res.json();
      if (data?.error) {
        setCurrentAppliedCoupon("");
        setcouponError(data && data?.error);
        setCouponApplyedText("");
        return;
      }
      setCurrentAppliedCoupon(couponValue);
      setcurrPrice(data.final_price);
      setdiscountValue(data && data.coupon_discount);
      setcouponError("");
      setCouponApplyedText("Coupon applied");
    } catch (error) {
      console.log("error", error);
    }
  };

  const getCouponDetailsApiFunc = async () => {
    try {
      const res = await getCouponDetails(token, {
        current_price: currPrice,
        coins: coins || 0,
        subscription: packageData?.id,
      });
      const data = await res.json();
      if (data?.error) {
        setcouponError(data && data?.error);
        return;
      }
      setcurrPrice((prev) => prev - data.coin_used);
      setreducedCoins(data.coin_used);
    } catch (error) {
      console.log(error);
    }
  };

  // useEffect(() => {
  //   if (isCoinsApplied) {
  //     getCouponDetailsApiFunc();
  //   } else {
  //     setcurrPrice((prev) => prev - coins);
  //   }
  // }, [isCoinsApplied]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (isCoinsApplied) {
      getCouponDetailsApiFunc();
    } else {
      console.log(
        "packageData?.price - reducedCoins",
        packageData?.price,
        reducedCoins
      );
      setcurrPrice(packageData?.price - discountValue);
      setreducedCoins(0);
    }
  }, [isCoinsApplied]);

  // useEffect(() => {
  //   // if (couponValue) {
  //   console.log(packageData?.price, discountValue, reducedCoins);
  //   setcurrPrice(packageData?.price - discountValue - reducedCoins);
  //   setCouponApplyedText("");
  //   setdiscountValue(0);
  //   setCurrentAppliedCoupon("");
  //   // }
  // }, [couponValue]);

  useEffect(() => {
    setdiscountValue(0);
    setCouponApplyedText("");
    setCurrentAppliedCoupon("");
  }, [couponValue]);

  useEffect(() => {
    setcurrPrice(packageData?.price - discountValue - reducedCoins);
  }, [packageData?.price, discountValue, reducedCoins]);

  return (
    <Modal
      open={isCardClicked}
      onClose={() => {
        setisCardClicked(false);
      }}
      className="d-flex-full a-flex-jsc">
      <div>
        {/* <Image
          src={CrossIcon}
          alt='alt'
          width={16}
          height={16}
          onClick={() => setisCardClicked(false)}
        /> */}
        <div className="apply-coins-main-container d-flex-col gap-8">
          <Image
            src={MedsyLogo}
            alt="alt"
            width={150}
            height={50}
            className="apply-coins-logo"
          />
          <div className="apply-coins-package-details-container">
            <center>
              <p className="titles1">Package Details</p>
            </center>
            <div className="d-flex-col gap-8">
              <p className="titles">
                <span className="highlight-text">Plan Duration: </span>
                {packageData?.term_in_months} Months
              </p>
              <p className="titles plan-tier">
                <span className="highlight-text">Plan Tier : </span>
                {packageData?.subscription_tier}
              </p>
              <p className="highlight-text">Package Includes</p>
              <div className="d-flex-col">
                {packageData?.categories?.map((val, key) => (
                  <li className="titles d-flex-al gap-8" key={key}>
                    <Image src={tickIcon} width={16} height={16} alt="" />
                    {/* {val?.name.replace("_", " ")} */}
                    {val.name === "Mcq"
                      ? "MCQ"
                      : val.name === "Test_Series"
                      ? "Test Series"
                      : val.name}
                  </li>
                ))}
              </div>
            </div>
          </div>
          <div className="apply-coins-input-container d-flex-col gap-8">
            <span className="highlight-text">
              Price of the package:{" "}
              <strong className="titles">{currPrice}</strong>
            </span>
            <span className="highlight-text">
              Total Coins you have :{" "}
              <strong className="titles">
                {coins ? coins - reducedCoins : 0}
              </strong>
            </span>
          </div>
          <div
            className={
              "apply-coins-input-container d-flex-full swith-container"
            }>
            <span className="highlight-text">Apply Coins for Discount</span>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <AntSwitch
                checked={isCoinsApplied}
                inputProps={{ "aria-label": "ant design" }}
                onChange={() => setisCoinsApplied((prev) => !prev)}
              />
            </Stack>
            {isCoinsApplied && !couponError && (
              <span className="green-text">
                {coins > 0 && reducedCoins > 0
                  ? "Coins applied"
                  : coins > 0 && reducedCoins == 0
                  ? "Coins can't apply for this pack"
                  : "You don't have coins"}
              </span>
            )}
          </div>

          <div className="apply-coins-input-container d-flex-col gap-8">
            <span className="highlight-text">Enter Coupon</span>
            <div className="d-flex gap-8">
              <input
                type="text"
                placeholder="Enter coupon"
                onChange={(e) => setcouponValue(e.target.value)}
              />
              <button
                disabled={
                  !couponValue.trim() ||
                  (currentApplyedCoupon
                    ? currentApplyedCoupon === couponValue
                    : false)
                }
                className={`cursor-ptr apply-btn`}
                onClick={() => applyCoinsOrCoupon()}>
                Apply
              </button>
            </div>
            <span className="apply-coins-coupon-error">{couponError}</span>
            {!couponError && (
              <span className="coupon-applyed-text">{couponApplyedText}</span>
            )}
          </div>
          <span className="apply-coins-or-text">or</span>
          <button
            className={`cursor-ptr buy-btn`}
            onClick={(e) =>
              buyPackage(
                e,
                packageData?.subscription_tier,
                packageData?.id,
                currPrice
              )
            }>
            Buy
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ApplyCoinsPopUp;

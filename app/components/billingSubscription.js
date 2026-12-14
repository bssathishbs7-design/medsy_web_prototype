"use client";
import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Cookies from "js-cookie";
import Image from "next/image";
import "../styles/scss/components/billingSubscription.scss";

import notesIcon from "../../public/assests/svg/longQnsIcon.svg";
import externalLink from "../../public/assests/svg/externalLinkIcon.svg";
import tickIcon from "../../public/assests/svg/tickIcon.svg";

const ApplyCoinsPopUp = dynamic(() => import("./applyCoinsPopUp"), {
  ssr: false,
});
const RecentTransaction = dynamic(() => import("./recentTransactions"), {
  ssr: false,
});
const Loader = dynamic(() => import("../loading"), { ssr: false });

import { getYearList } from "../helper/apicalls/signUp";
import { usePathname } from "next/navigation";
import {
  getSubscriptionData,
  buySubscription,
  verifyPayment,
  getLastTransaction,
  getPaidSubscriptionData,
} from "../helper/apicalls/components/subscriptions";
import { getUserDetails } from "../helper/apicalls/profile";
import { isTokenValid } from "../commonFunction/commonFunction";

let razorpayLoadPromise;

/** @returns {Promise<void>} Load checkout on demand, sharing concurrent requests. */
const loadRazorpay = () => {
  if (window.Razorpay) return Promise.resolve();
  if (razorpayLoadPromise) return razorpayLoadPromise;
  razorpayLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      window.clearTimeout(timeout);
      script.remove();
      razorpayLoadPromise = null;
      reject(new Error("Unable to load payment checkout. Please try again."));
    };
    const timeout = window.setTimeout(fail, 15000);
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      if (!window.Razorpay) return fail();
      window.clearTimeout(timeout);
      resolve();
    };
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return razorpayLoadPromise;
};

const BillingSubscription = ({ userData, handleRefresh, subscriptionOpen }) => {
  const token = Cookies.get("token");
  const pathname = usePathname();
  const [packages, setPackages] = useState([]);
  const [clickedPackages, setClickedPackages] = useState([]);
  const [lastTransaction, setLastTransaction] = useState();
  const [currentPlan, setCurrentPlan] = useState("free");
  const [isCardClicked, setisCardClicked] = useState(false);
  const [previousPopup, setPreviousPopup] = useState(false);
  const [couponValue, setcouponValue] = useState("");
  const [reducedCoins, setreducedCoins] = useState(0);
  const [discountValue, setdiscountValue] = useState(0);
  const [year, setYear] = useState();
  const [selectedYear, setSelectedYear] = useState(
    userData?.user?.year ? userData?.user?.year : null
  );
  const paths = pathname?.split("/").filter((val) => val != "");
  const [isLoading, setIsLoading] = useState(false);
  const [userInfo, setUserInfo] = useState();

  const courseKey = userData?.user?.course
    ? userData?.user?.course
    : Cookies.get("course")
    ? Cookies.get("course")
    : localStorage?.getItem("course")
    ? localStorage?.getItem("course")
    : null;
  const username = userData?.user?.username
    ? userData?.user?.username
    : localStorage?.getItem("name");

  const getSubscription = async () => {
    try {
      let res;
      if (pathname.includes("/profile")) {
        res = await getSubscriptionData(token, courseKey, selectedYear);
      } else {
        res = await getPaidSubscriptionData(token, courseKey, selectedYear);
      }
      const data = await res.json();

      setPackages(data);
    } catch (error) {
      console.error("Error fetching subscription data:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const buyPackage = async (e, subscriptionTier, packages) => {
    e.preventDefault();

    try {
      await loadRazorpay();
      const buyRes = await buySubscription(token, {
        subscription_tier: subscriptionTier,
        subscription: packages,
        coupon: discountValue,
        coins: reducedCoins,
      });
      const data = await buyRes.json();
      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: "Medsy",
        coupon: couponValue,
        coins: reducedCoins,
        description: `${subscriptionTier} Plan Subscription`,
        order_id: data.order_id,
        handler: async function (response) {
          try {
            if (
              !response ||
              !response.razorpay_payment_id ||
              !response.razorpay_order_id ||
              !response.razorpay_signature
            ) {
              console.log("Invalid payment response data");
              return;
            }

            const mode = response?.razorpay_payment_method || "unknown";
            const verifyRes = await verifyPayment(token, {
              payment_id: response.razorpay_payment_id,
              order_id: response.razorpay_order_id,
              signature: response.razorpay_signature,
              subscription: packages,
              mode: mode,
              amount_paid: data.amount,
              coupon: couponValue,
              status: "success",
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.status === 200) {
              console.log("Payment Successful!");
              handleRefresh?.();
            } else {
              console.log("Payment Verification Failed");
            }
          } catch (error) {
            console.error("Verification error:", error);
            console.log("Payment Verification Failed");
          }
        },
        prefill: {
          name: username,
        },
        theme: {
          color: "#3399cc",
        },
      };
      if (typeof window !== "undefined" && typeof window.Razorpay === "undefined") {
        console.log("Razorpay SDK not loaded");
        return;
      }

      if (options) {
        const rzp1 = new window.Razorpay(options);
        rzp1.open();
      }
    } catch (error) {
      console.error("Error initiating subscription:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const getLastTransactionDetails = async () => {
    try {
      const res = await getLastTransaction(token, courseKey, selectedYear);
      const data = await res.json();
      setLastTransaction(data);
      if (data?.user_subscription?.subscription?.subscription_tier) {
        setCurrentPlan(
          data?.user_subscription?.subscription?.subscription_tier
        );
      } else if (data?.subscription_tier) {
        setCurrentPlan(data?.subscription_tier);
      }
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };
  const getYearLists = async () => {
    try {
      const res = await getYearList(courseKey);
      const data = await res.json();
      setYear(data);
      if (!userData?.user?.year && data && data.length > 0) {
        setSelectedYear(data[0]?.key);
      }
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  const getUserInformation = async () => {
    try {
      if (isTokenValid(token)) {
        const response = await getUserDetails(token);
        const res = await response.json();
        setUserInfo(res[0]);
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    if (!pathname.includes("/profile") && subscriptionOpen) {
      setSelectedYear(paths[3]);
      getUserInformation();
    }
    if (pathname.includes("/profile")) {
      getYearLists();
    }
  }, []);

  useEffect(() => {
    if (courseKey && selectedYear) {
      setIsLoading(true);
      getSubscription();
      getLastTransactionDetails();
    }
  }, [selectedYear]);

  return (
    <div
      className="billing-subscription w-100 d-flex-col"
      style={{
        width: `${!pathname.includes("/profile") ? "max-content" : ""}`,
      }}>
      {isLoading && <Loader />}
      {isCardClicked && (
        <ApplyCoinsPopUp
          isCardClicked={isCardClicked}
          setisCardClicked={setisCardClicked}
          coins={
            userData?.user?.coins
              ? userData?.user?.coins
              : userInfo?.user?.coins
              ? userInfo?.user?.coins
              : null
          }
          couponValue={couponValue}
          setcouponValue={setcouponValue}
          reducedCoins={reducedCoins}
          setreducedCoins={setreducedCoins}
          packageData={clickedPackages}
          buyPackage={buyPackage}
          discountValue={discountValue}
          setdiscountValue={setdiscountValue}
        />
      )}
      {pathname.includes("/profile") && (
        <div className="user-options-selector1 d-flex-jb">
          <div className="opt-box d-flex gap-8">
            {year &&
              year?.map((years, ind) => {
                return (
                  <div className="option-item1" key={ind}>
                    <button
                      className={`user-option1 cursor-ptr ${
                        years?.key === selectedYear ? "active1" : null
                      }`}
                      value={years?.name}
                      onClick={() => setSelectedYear(years?.key)}>
                      {years?.name}
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      )}
      {previousPopup && pathname.includes("/profile") && (
        <RecentTransaction
          previousPopup={previousPopup}
          setPreviousPopup={setPreviousPopup}
          course={courseKey}
          year={selectedYear}
        />
      )}
      {lastTransaction &&
      pathname.includes("/profile") &&
      lastTransaction?.user_subscription?.subscription?.subscription_tier &&
      lastTransaction?.user_subscription?.subscription?.subscription_tier !==
        "free" &&
      lastTransaction?.user_subscription?.subscription?.subscription_tier !==
        "free_trial" ? (
        <div className="subscription-info d-flex-jb d-flex-al">
          <div className="d-flex-al gap-8">
            <Image src={notesIcon} alt="icon" width={24} height={24} />
            <div className="d-flex-col ">
              <p className="subscribed-plan">
                You are currently subscribed to{" "}
                <span className="curr-plan">
                  {
                    lastTransaction?.user_subscription?.subscription
                      ?.subscription_tier
                  }
                </span>{" "}
                Plan{" "}
              </p>
              <p className="subscription-date">
                Active till{" "}
                <span>{lastTransaction?.user_subscription?.expiry}</span>.
              </p>
            </div>
          </div>
          <button
            className="previous-payments d-flex-al gap-8 cursor-ptr"
            onClick={() => setPreviousPopup(true)}>
            <Image src={externalLink} alt="link" height={16} width={16} />
            Previous payments
          </button>
        </div>
      ) : null}
      <div
        className={`d-flex-al ${
          pathname.includes("/profile")
            ? "subscription-cards"
            : "subscription-cards-1"
        }`}>
        {packages?.length > 0 ? (
          packages?.map((pack, ind) => {
            return (
              <div className="package-card d-flex-col" key={ind}>
                <p
                  className={`package-type ${
                    pack.subscription_tier !== "free" ? "active" : ""
                  }`}>
                  {pack.subscription_tier === "free_trial"
                    ? "Free Trial"
                    : pack.subscription_tier}
                </p>

                <p className="material-access">
                  {"Free access to 1500+ learning materials"}
                </p>

                {pack.subscription_tier !== "free_trial" &&
                  pack.subscription_tier !== "free" && (
                    <p className="active month-text">{`${
                      pack.term_in_months
                    } Month${pack.term_in_months == 1 ? "" : "s"}`}</p>
                  )}

                <p
                  className={`price ${
                    pack.subscription_tier === "free_trial"
                      ? "active free-trial-text"
                      : pack.subscription_tier !== "free"
                      ? "active"
                      : ""
                  }`}>
                  {pack.subscription_tier === "free_trial"
                    ? `Free trail ends in ${pack?.remaining_days} ${
                        pack?.remaining_days > 1 ? "days" : "day"
                      }`
                    : `₹${pack.price}`}

                  {pack.subscription_tier !== "free_trial" &&
                    pack.subscription_tier !== "free" && (
                      <span className="gst-text"> Inclusive of 18% GST</span>
                    )}
                </p>

                {pack.id ===
                  lastTransaction?.user_subscription?.subscription?.id ||
                pack.subscription_tier === "free_trial" ? (
                  <button className="defualt-plan w-100" disabled>
                    {pack.context || "(Current plan)"}
                  </button>
                ) : (
                  <button
                    disabled={
                      currentPlan !== "free" &&
                      pack.subscription_tier === "free"
                        ? true
                        : false
                    }
                    className={`${
                      pack.subscription_tier === "free"
                        ? "defualt-plan"
                        : "plan-btn"
                    } w-100`}
                    onClick={() => {
                      setClickedPackages(pack);
                      setisCardClicked(true);
                    }}>
                    {/* {pack.subscription_tier === "pro" && currentPlan !== "pro"
                      ? "Request a Demo"
                      : pack.subscription_tier === "premium" &&
                        currentPlan !== "premium"
                      ? "Upgrade"
                      : pack.subscription_tier === "free" &&
                        currentPlan !== "free"
                      ? "Free"
                      : null} */}
                    {pack.subscription_tier === "free" ? "Free" : "Upgrade"}
                  </button>
                )}

                <div className="feature-list d-flex-col">
                  {pack.categories &&
                    pack.categories.map((data, i) => (
                      <p className="feature-item d-flex-al gap-8" key={i}>
                        <Image
                          src={tickIcon}
                          alt="tick"
                          height={16}
                          width={16}
                        />
                        {data.name === "Mcq"
                          ? "MCQ"
                          : data.name === "Test_Series"
                          ? "Test Series"
                          : data.name}
                      </p>
                    ))}
                </div>
              </div>
            );
          })
        ) : (
          <div className="subcription-popup-container">
            <p className="subscription-popup-text">
              No Subscription Packages Available
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BillingSubscription;

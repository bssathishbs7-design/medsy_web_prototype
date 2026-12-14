"use client";

import dynamic from "next/dynamic";
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { isTokenValid } from "../commonFunction/commonFunction";

const Button = dynamic(
  () => import("@mui/material").then((mod) => mod.Button),
  { ssr: false }
);

const SignInBtn = () => {
  const router = useRouter();
  const institution = localStorage.getItem("institution") || "medsy";
  const handleSignIn = () => {
    router.push("/signIn");
  };

  useEffect(() => {
    const token = Cookies.get("token");
    if (isTokenValid(token)) {
      router.push(`/${institution}/dashboard`).then(() => {
        window.location.reload();
      });
    }
  }, []);

  return (
    <Button className="signin-btn" onClick={() => handleSignIn()}>
      Signin
    </Button>
  );
};

export default SignInBtn;

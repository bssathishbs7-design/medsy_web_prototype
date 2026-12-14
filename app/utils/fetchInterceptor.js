// "use client";

// console.log("✅ fetchInterceptor loaded");

// const logout = () => {
//   if (typeof window !== "undefined") {
//     localStorage.removeItem("authToken");

//     document.cookie.split(";").forEach((cookie) => {
//       const name = cookie.split("=")[0].trim();
//       document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
//     });

//     window.location.href = "/signIn";
//   }
// };

// const originalFetch = fetch;

// global.fetch = async (input, init = {}) => {
//   const response = await originalFetch(input, {
//     credentials: "include",
//     ...init,
//   });

//   if (response.status === 401) {
//     logout();
//     return response;
//   }

//   return response;
// };

// "use client";

// import { logout } from "../commonFunction/commonFunction";

// const logout = () => {
//   if (typeof window !== "undefined") {
//     document.cookie.split(";").forEach((cookie) => {
//       const name = cookie.split("=")[0].trim();
//       document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
//     });

//     window.location.href = "/signIn";
//   }
// };

// const originalFetch = window.fetch;

// window.fetch = async (input, init = {}) => {
//   const url = typeof input === "string" ? input : input.pathname;

//   const isSameOrigin = url.startsWith("/");

//   const modifiedInit = {
//     ...init,
//     credentials: isSameOrigin ? "include" : init.credentials || "same-origin",
//   };

//   const response = await originalFetch(input, modifiedInit);

//   if (response.status === 401) {
//     logout();
//   }

//   return response;
// };

"use client";

import Cookies from "js-cookie";
import { logout } from "../commonFunction/commonFunction";

const originalFetch = window.fetch;

/** Read the active session at response time, rather than retaining an old login. */
const currentSessionToken = () => Cookies.get("token") || localStorage.getItem("token") || "";
const normalizeToken = (value) => (value || "").replace(/^Bearer\s+/i, "").trim();

window.fetch = async (input, init = {}) => {
  const url = typeof input === "string" ? input : input.url || input;
  const isSameOrigin = url && url.startsWith ? url.startsWith("/") : false;

  const requestHeaders = new Headers(init.headers ?? input?.headers);
  const sessionAtStart = normalizeToken(currentSessionToken());
  const requestToken = normalizeToken(requestHeaders.get("Authorization"));

  const modifiedInit = {
    ...init,
    credentials: isSameOrigin ? "include" : init.credentials || "same-origin",
    headers: requestHeaders,
  };

  try {
    const response = await originalFetch(input, modifiedInit);

    if (response.status === 401) {
      const urlStr =
        typeof input === "string" ? input : input?.url || String(input || "");
      const isDoapActivityList =
        typeof urlStr === "string" &&
        urlStr.includes("getallUserDoapactivity");
      const onSignInPage =
        typeof window !== "undefined" &&
        window.location.pathname.includes("/signIn");
      if (
        !isDoapActivityList && !onSignInPage && requestToken &&
        requestToken === sessionAtStart &&
        requestToken === normalizeToken(currentSessionToken())
      ) {
        logout();
      }
      return response;
    }

    return response;
  } catch (error) {
    console.error("Fetch error:", error);
    throw error;
  }
};

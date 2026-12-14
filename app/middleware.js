"use client";
import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter, usePathname } from "next/navigation";
import { jwtDecode } from "jwt-decode";
import CreateDate from "./helper/apicalls/common/createDate";
import { isTokenValid } from "./commonFunction/commonFunction";
import { syncInstitutionRoute, persistPrimaryInstitution } from "./commonFunction/institutionRouting";
import { getUserDetails } from "./helper/apicalls/profile";

const PUBLIC_PATH_SEGMENTS = new Set([
  "signIn",
  "signUp",
  "login",
  "institution",
  "institutions",
  "student",
  "universities",
  "blog",
  "terms-and-conditions",
  "privacy-policy",
  "cancelpolicy",
  "refundpolicy",
  "our-team",
  "aboutus",
  "coursehome",
  "coursedetails",
  "forgot-password",
  "reset-password",
  "report",
  "health",
  "yearwise",
  "MBBSStudents",
  "medsypolicy",
  "campus-demo",
  "request-demo",
  "UpdateUI",
]);

const PROTECTED_APP_SEGMENTS = new Set([
  "active-recall",
  "adaptive-learning",
  "analytics",
  "dashboard",
  "doapstudent",
  "learn",
  "my-assessment",
  "notes",
  "profile",
  "saved",
  "support",
]);

function getPathSegments(pathname) {
  return pathname?.split("/").filter(Boolean) || [];
}

function isPublicPath(pathname) {
  if (pathname === "/") return true;
  const [first] = getPathSegments(pathname);
  return PUBLIC_PATH_SEGMENTS.has(first);
}

function isProtectedPath(pathname) {
  const [first, second] = getPathSegments(pathname);
  return (
    PROTECTED_APP_SEGMENTS.has(first) || PROTECTED_APP_SEGMENTS.has(second)
  );
}

export default function Middleware() {
  const router = useRouter();
  const pathname = usePathname();
  const [token, settoken] = useState("");

  useEffect(() => {
    if (pathname.includes("/dashboard")) {
      const localtoken = localStorage.getItem("token");
      const localcourse = localStorage.getItem("course");
      const newuser = localStorage.getItem("newuser");

      if (localtoken && !Cookies.get("token")) {
        try {
          const decodedToken = jwtDecode(localtoken);
          const currentTime = Date.now() / 1000;

          if (decodedToken.exp < currentTime) {
            Cookies.remove("token");
            localStorage.removeItem("token");
            if (!pathname?.includes("/signIn")) {
              router.replace("/signIn");
            }
            return;
          }
        } catch (error) {
          Cookies.remove("token");
          localStorage.removeItem("token");
          if (!pathname?.includes("/signIn")) {
            router.replace("/signIn");
          }
          return;
        }

        if (!Cookies.get("token")) Cookies.set("token", localtoken);
      }

      if (localcourse && !Cookies.get("course")) {
        Cookies.set("course", localcourse);
      }

      if (newuser && !Cookies.get("newuser")) {
        Cookies.set("newuser", newuser);
      }

      if (
        Cookies.get("token") &&
        Cookies.get("course") &&
        Cookies.get("newuser")
      ) {
        localStorage.removeItem("token");
        localStorage.removeItem("course");
        localStorage.removeItem("newuser");
      }
    }
  }, [pathname]);

  useEffect(() => {
    const cookieToken = Cookies.get("token");
    const localToken =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    settoken("");

    const activeToken = cookieToken || localToken;
    if (activeToken) {
      try {
        const decodedToken = jwtDecode(activeToken);
        const currentTime = Date.now() / 1000;

        if (decodedToken.exp < currentTime) {
          Cookies.remove("token");
          localStorage.removeItem("token");
          if (!pathname?.includes("/signIn")) {
            router.replace("/signIn");
          }
          return;
        }
      } catch (error) {
        Cookies.remove("token");
        localStorage.removeItem("token");
        if (!pathname?.includes("/signIn")) {
          router.replace("/signIn");
        }
        return;
      }

      if (!Cookies.get("token") && localToken) {
        Cookies.set("token", localToken);
      }
    }
    settoken(activeToken || "");
    if (!activeToken) {
      if (isPublicPath(pathname)) return;

      router.replace(isProtectedPath(pathname) ? "/signIn" : "/");
    }
  }, [pathname, router]);

  useEffect(() => {
    const currentToken = () => Cookies.get("token") || localStorage.getItem("token");
    const authToken = currentToken();
    if (!authToken || authToken !== token) return;
    try {
      if (!isTokenValid(authToken)) return;
    } catch {
      return;
    }
    let cancelled = false;
    const isCurrent = () => !cancelled && currentToken() === authToken;

    (async () => {
      try {
        const res = await getUserDetails(authToken);
        if (!isCurrent()) return;
        if (res.ok) {
          const data = await res.json();
          if (!isCurrent()) return;
          const pk = data?.user?.primary_institution_key;
          if (pk) persistPrimaryInstitution(pk);
        }
      } catch (err) {
        /* profile optional for routing */
      }
      if (isCurrent()) syncInstitutionRoute(pathname, router, authToken);
    })();
    return () => { cancelled = true; };
  }, [pathname, token, router]);

  useEffect(() => {
    if (isTokenValid(token)) {
      (async () => {
        try {
          await CreateDate(token);
        } catch (err) {
          console.log(err);
        }
      })();
    }
  }, [token]);

  return <div></div>;
}

// "use client";
// import dynamic from "next/dynamic";
// import React, { useEffect, useState } from "react";
// import Cookies from "js-cookie";
// import { useRouter, usePathname } from "next/navigation";
// import CreateDate from "./helper/apicalls/common/createDate";
// import { isTokenValid } from "./commonFunction/commonFunction";
// const jwtDecode = dynamic(() => import("jwt-decode"));

// export default function Middleware() {
//   const router = useRouter();
//   const pathname = usePathname();
//   const [token, settoken] = useState("");

//   const buildUrl = (route) => {
//     const publicRoutes = [
//       "/signIn",
//       "/signUp",
//       "/blog",
//       "/coursehome",
//       "/coursedetails",
//     ];
//     const isPublicRoute = publicRoutes.some(
//       (publicRoute) => route === publicRoute
//     );

//     if (isPublicRoute) {
//       return route;
//     }

//     const institution = localStorage.getItem("institution");
//     if (institution) {
//       return `/${institution}${route.startsWith("/") ? route : `/${route}`}`;
//     }

//     return route;
//   };

//   // // Auto-redirect if accessing learn/dashboard without institution - FIXED
//   // useEffect(() => {
//   //   const segments = pathname.split("/").filter((segment) => segment);
//   //   const institution = localStorage.getItem("institution");

//   //   // Only redirect if we have institution AND current path doesn't already have it
//   //   if (
//   //     institution &&
//   //     (segments[0] === "learn" || segments[0] === "dashboard") &&
//   //     segments.length >= 1 &&
//   //     !pathname.startsWith(`/${institution}/`)
//   //   ) {
//   //     router.push(`/${institution}${pathname}`);
//   //   }
//   // }, [pathname]);

//   useEffect(() => {
//     if (pathname.includes("/dashboard")) {
//       const localtoken = localStorage.getItem("token");
//       const localcourse = localStorage.getItem("course");
//       const newuser = localStorage.getItem("newuser");

//       if (localtoken) {
//         try {
//           const decodedToken = jwtDecode(localtoken);
//           const currentTime = Date.now() / 1000;

//           if (decodedToken.exp < currentTime) {
//             Cookies.remove("token");
//             router.push(buildUrl("/signIn"));
//             return;
//           }
//         } catch (error) {
//           Cookies.remove("token");
//           router.push(buildUrl("/signIn"));
//           return;
//         }

//         if (!Cookies.get("token")) Cookies.set("token", localtoken);
//       }

//       if (localcourse && !Cookies.get("course")) {
//         Cookies.set("course", localcourse);
//       }

//       if (newuser && !Cookies.get("newuser")) {
//         Cookies.set("newuser", newuser);
//       }

//       if (
//         Cookies.get("token") &&
//         Cookies.get("course") &&
//         Cookies.get("newuser")
//       ) {
//         localStorage.removeItem("token");
//         localStorage.removeItem("course");
//         localStorage.removeItem("newuser");
//       }
//     }
//   }, [pathname]);

//   useEffect(() => {
//     const cookieToken = Cookies.get("token");
//     settoken(cookieToken);

//     if (cookieToken) {
//       try {
//         const decodedToken = jwtDecode(cookieToken);
//         const currentTime = Date.now() / 1000;

//         if (decodedToken.exp < currentTime) {
//           Cookies.remove("token");
//           router.push(buildUrl("/signIn"));
//           return;
//         }
//       } catch (error) {
//         Cookies.remove("token");
//         router.push(buildUrl("/signIn"));
//         return;
//       }
//     }

//     if (!cookieToken) {
//       const publicRoutes = [
//         "/",
//         "/signUp",
//         "/signIn",
//         "/blog",
//         "/medsypolicy",
//         "/terms-and-conditions",
//         "/privacy-policy",
//         "/cancelpolicy",
//         "/refundpolicy",
//         "/aboutus",
//         "/coursehome",
//         "/coursedetails",
//       ];

//       const isPublicRoute = publicRoutes.some(
//         (publicRoute) =>
//           pathname === publicRoute || pathname.includes(publicRoute)
//       );

//       if (!isPublicRoute) {
//         router.push(buildUrl("/signIn"));
//       }
//     }
//   }, [pathname]);

//   useEffect(() => {
//     if (isTokenValid(token)) {
//       (async () => {
//         try {
//           await CreateDate(token);
//         } catch (err) {
//           console.log(err);
//         }
//       })();
//     }
//   }, [token]);

//   return <div></div>;
// }

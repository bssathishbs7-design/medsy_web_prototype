import "../lib/fetchwithcert";
import "./utils/fetchInterceptor";
import "../app/styles/scss/common/index.scss";
import "./globals.css";
import "./css-styles/css/app.css";
import { ThemeProvider } from "./components/themeContent";
import dynamic from "next/dynamic";
import { defaultSeoDescription, siteMetadataBase } from "./seoMetadata";

// const Loader = dynamic(()=>import("./loading"));
const MainWrapper = dynamic(() => import("./components/mainWrapper"), {
  loading: () => (
    <div className="loader-overlay">
      <div className="loader" />
    </div>
  ),
});

export const metadata = {
  metadataBase: siteMetadataBase,
  title: "Medsy",
  description: defaultSeoDescription,

  openGraph: {
    title: "Medsy",
    description: defaultSeoDescription,
    url: "/",
    siteName: "Medsy",
    images: [
      {
        url: "https://qa.medsy.ai/assests/png/bootcampAiImg.png",
        width: 1200,
        height: 630,
        alt: "Medsy - AI-powered medical education platform",
      },
    ],
    type: "website",
  },
};

// Admin site to warm up, from the same setting as AdminLoginWarmFrame (QA FE-1). Unset on QA
// and local builds, so they never prefetch the live PROD admin.
const ADMIN_ORIGIN = (() => {
  try {
    return process.env.NEXT_PUBLIC_ADMIN_LOGIN_URL ? new URL(process.env.NEXT_PUBLIC_ADMIN_LOGIN_URL).origin : "";
  } catch {
    return "";
  }
})();

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light">
      <head>
        <meta name="color-scheme" content="light" />
        <link rel="icon" href="/assests/png/favicon.ico" type="image/x-icon" />
        {ADMIN_ORIGIN && (
          <>
            <link rel="dns-prefetch" href={ADMIN_ORIGIN.replace(/^https?:/, "")} />
            <link rel="preconnect" href={ADMIN_ORIGIN} />
            <link rel="prefetch" href={`${ADMIN_ORIGIN}/login`} as="document" />
            <link rel="prefetch" href={`${ADMIN_ORIGIN}/bundle.js`} as="script" />
            <script
              type="speculationrules"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  prefetch: [
                    {
                      source: "list",
                      urls: [`${ADMIN_ORIGIN}/login`, `${ADMIN_ORIGIN}/bundle.js`],
                      eagerness: "eager",
                    },
                  ],
                }),
              }}
            />
          </>
        )}

        {/* Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,100..900&display=swap"
          rel="stylesheet"
        />
      </head>

      <body>
        <ThemeProvider>
          <div className="main-container">
            <MainWrapper>{children}</MainWrapper>
          </div>
        </ThemeProvider>


      </body>
    </html>
  );
}

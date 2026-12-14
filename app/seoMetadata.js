export const siteMetadataBase = new URL(
  process.env.NEXT_PUBLIC_URL_FRONTEND || "https://qa.medsy.ai"
);

export const defaultSeoDescription =
  "Medsy is an AI-powered academic partner for medical education, with a command centre for institutions and a personalised learning companion for students.";

const defaultOgImage = {
  url: "/assests/png/bootcampAiImg.png",
  width: 1200,
  height: 630,
  alt: "Medsy - AI-powered medical education platform",
};

export const landingPageSeo = {
  home: {
    title: "Medsy - Medical Education Made Easy",
    description: defaultSeoDescription,
    path: "/",
  },
  institution: {
    title: "For institutions - Medsy",
    description: defaultSeoDescription,
    path: "/institution",
  },
  student: {
    title: "For students - Medsy",
    description: defaultSeoDescription,
    path: "/student",
  },
  about: {
    title: "About us - Medsy",
    description:
      "Why Medsy exists: a learning experience system that reads how medical students reason, not just what they scored. Built in Chennai by Blue Silicon Infotech.",
    path: "/aboutus",
  },
  team: {
    title: "Our team - Medsy",
    description:
      "The engineers and educators behind Medsy - a small Chennai leadership team building medical education software alongside the faculty who use it.",
    path: "/our-team",
  },
  blog: {
    title: "Blog - Medsy",
    description:
      "The Medsy journal: practical writing on blueprinting, Bloom's ladder, CBME in practice and reading a cohort - for people who set papers and run departments.",
    path: "/blog",
  },
  terms: {
    title: "Terms and conditions - Medsy",
    description:
      "Terms and conditions for Medsy.Ai, including website use, services, personal information, device access and cookies.",
    path: "/terms-and-conditions",
  },
  privacy: {
    title: "Privacy policy - Medsy",
    description:
      "A structured summary of the Privacy Policy and related Website terms provided for Medsy.Ai users.",
    path: "/privacy-policy",
  },
  cancellation: {
    title: "Cancellation policy - Medsy",
    description:
      "How Medsy subscriptions and institutional agreements can be cancelled, and what happens to access and data afterwards.",
    path: "/cancelpolicy",
  },
  refund: {
    title: "Refund policy - Medsy",
    description:
      "When a Medsy subscription or institutional licence is refundable, how a request is made and how long it takes.",
    path: "/refundpolicy",
  },
};

/**
 * Builds Next.js page metadata for public marketing/legal pages.
 *
 * @param {{ title: string, description: string, path: string }} seo
 * Page SEO content and canonical path.
 * @returns {import("next").Metadata}
 */
export function createPageMetadata(seo) {
  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: seo.path,
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: seo.path,
      siteName: "Medsy",
      images: [defaultOgImage],
      type: "website",
    },
  };
}

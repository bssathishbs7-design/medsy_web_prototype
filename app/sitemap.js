export default function generateSitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_URL_FRONTEND || "https://medsy.ai";
  const lastModified = new Date().toISOString();

  return [
    "/",
    "/institution",
    "/student",
    "/aboutus",
    "/blog",
    "/our-team",
    "/terms-and-conditions",
    "/privacy-policy",
    "/cancelpolicy",
    "/refundpolicy",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified,
  }));
}

import LandingFrame from "./UpdateUI/Landingpage/LandingFrame";
import AdminLoginWarmFrame from "./UpdateUI/Landingpage/AdminLoginWarmFrame";
import { createPageMetadata, landingPageSeo } from "./seoMetadata";

export const metadata = createPageMetadata(landingPageSeo.home);

export default function Home() {
  return (
    <>
      <LandingFrame
        title="Medsy landing page"
        src="/UpdateUI/Landingpage/render/Medsy%20Landing%20v1.dc.html"
      />
      <AdminLoginWarmFrame />
    </>
  );
}

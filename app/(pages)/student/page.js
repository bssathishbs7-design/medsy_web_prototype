import LandingFrame from "../../UpdateUI/Landingpage/LandingFrame";
import { createPageMetadata, landingPageSeo } from "../../seoMetadata";

export const metadata = createPageMetadata(landingPageSeo.student);

export default function StudentPage() {
  return (
    <LandingFrame
      title="Medsy for students"
      src="/UpdateUI/Landingpage/render/Medsy%20Landing%20v1.dc.html?tab=1"
    />
  );
}

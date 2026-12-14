import LandingFrame from "../../UpdateUI/Landingpage/LandingFrame";
import { createPageMetadata, landingPageSeo } from "../../seoMetadata";

export const metadata = createPageMetadata(landingPageSeo.institution);

export default function InstitutionPage() {
  return (
    <LandingFrame
      title="Medsy for institutions"
      src="/UpdateUI/Landingpage/render/Medsy%20Landing%20v1.dc.html?tab=0"
    />
  );
}

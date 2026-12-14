import LandingFrame from "../../UpdateUI/Landingpage/LandingFrame";
import { createPageMetadata, landingPageSeo } from "../../seoMetadata";

export const metadata = createPageMetadata(landingPageSeo.terms);

export default function TermsAndConditionsPage() {
  return (
    <LandingFrame
      title="Medsy terms and conditions"
      src="/UpdateUI/Landingpage/render/Terms%20and%20Conditions.dc.html"
    />
  );
}

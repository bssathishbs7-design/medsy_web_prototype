import LandingFrame from "../../UpdateUI/Landingpage/LandingFrame";
import { createPageMetadata, landingPageSeo } from "../../seoMetadata";

export const metadata = createPageMetadata(landingPageSeo.refund);

export default function RefundPolicyPage() {
  return (
    <LandingFrame
      title="Medsy refund policy"
      src="/UpdateUI/Landingpage/render/Refund%20Policy.dc.html"
    />
  );
}

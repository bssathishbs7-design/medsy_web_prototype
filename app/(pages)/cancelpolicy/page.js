import LandingFrame from "../../UpdateUI/Landingpage/LandingFrame";
import { createPageMetadata, landingPageSeo } from "../../seoMetadata";

export const metadata = createPageMetadata(landingPageSeo.cancellation);

export default function CancellationPolicyPage() {
  return (
    <LandingFrame
      title="Medsy cancellation policy"
      src="/UpdateUI/Landingpage/render/Cancellation%20Policy.dc.html"
    />
  );
}

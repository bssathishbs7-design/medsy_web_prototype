import LandingFrame from '../LandingFrame';
import { createPageMetadata, landingPageSeo } from '../../../seoMetadata';

export const metadata = createPageMetadata(landingPageSeo.cancellation);

export default function CancellationLandingPage() {
  return (
    <LandingFrame
      title="Medsy cancellation policy"
      src="/UpdateUI/Landingpage/render/Cancellation%20Policy.dc.html"
    />
  );
}

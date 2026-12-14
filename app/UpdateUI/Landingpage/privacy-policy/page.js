import LandingFrame from '../LandingFrame';
import { createPageMetadata, landingPageSeo } from '../../../seoMetadata';

export const metadata = createPageMetadata(landingPageSeo.privacy);

export default function PrivacyLandingPage() {
  return (
    <LandingFrame
      title="Medsy privacy policy"
      src="/UpdateUI/Landingpage/render/Privacy%20Policy.dc.html"
    />
  );
}

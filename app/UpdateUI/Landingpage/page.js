import LandingFrame from './LandingFrame';
import { createPageMetadata, landingPageSeo } from '../../seoMetadata';

export const metadata = createPageMetadata(landingPageSeo.home);

export default function LandingPage() {
  return (
    <LandingFrame
      title="Medsy landing page"
      src="/UpdateUI/Landingpage/render/Medsy%20Landing%20v1.dc.html"
    />
  );
}

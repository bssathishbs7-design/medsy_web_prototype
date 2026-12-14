import LandingFrame from '../LandingFrame';
import { createPageMetadata, landingPageSeo } from '../../../seoMetadata';

export const metadata = createPageMetadata(landingPageSeo.about);

export default async function AboutLandingPage({ searchParams }) {
  const params = await searchParams;
  const audience = params?.audience === "student" ? "?audience=student" : "";

  return (
    <LandingFrame
      title="Medsy about us"
      src={`/UpdateUI/Landingpage/render/About%20Us.dc.html${audience}`}
    />
  );
}

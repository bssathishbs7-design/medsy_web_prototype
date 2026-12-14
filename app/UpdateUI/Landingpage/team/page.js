import LandingFrame from '../LandingFrame';
import { createPageMetadata, landingPageSeo } from '../../../seoMetadata';

export const metadata = createPageMetadata(landingPageSeo.team);

export default async function TeamLandingPage({ searchParams }) {
  const params = await searchParams;
  const audience = params?.audience === "student" ? "?audience=student" : "";

  return (
    <LandingFrame
      title="Medsy team"
      src={`/UpdateUI/Landingpage/render/Our%20Team.dc.html${audience}`}
    />
  );
}

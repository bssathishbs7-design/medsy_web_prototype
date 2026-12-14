import LandingFrame from "../../../UpdateUI/Landingpage/LandingFrame";
import { createPageMetadata, landingPageSeo } from "../../../seoMetadata";

export const metadata = createPageMetadata(landingPageSeo.blog);

export default function BlogPostPage() {
  return (
    <LandingFrame
      title="Medsy blog"
      src="/UpdateUI/Landingpage/render/Blog.dc.html"
    />
  );
}
